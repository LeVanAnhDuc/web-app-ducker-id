# Forgot password by magic link — idempotent verify

Date: 2026-12-21 · Branch: `fix/forgot-password-magic-link-idempotent`

## Problem

Opening a forgot-password magic link in `next dev` hangs on "Verifying..." although
`POST /auth/forgot-password/magic-link/verify` answers 200.

The page verifies the link from a mount effect. Verify **consumes** the link
(`cleanupAll`) and swaps it for a `resetToken`, so a second call fails. BUG-PASSWORD-03
(fixed 2026-10-15) stopped StrictMode's second effect from verifying twice with a
`useRef` guard. That guard is what now hangs the page:

1. Mount 1 — `useMutation`'s observer subscribes, the effect calls `mutate()`, which
   attaches the observer to the in-flight mutation.
2. StrictMode's simulated unmount — the observer loses its last listener and
   `MutationObserver.onUnsubscribe` detaches it from the mutation.
3. Mount 2 — the observer subscribes again but only `mutate()` re-attaches it, and the
   ref guard skips that call.
4. The 200 arrives. The mutation-level `onSuccess` runs (`resetToken` is set), but the
   observer never hears of it, so `isPending` stays `true` and the form keeps
   rendering its "Verifying..." branch.

Production has no StrictMode, so it works there — but the code relies on a mount
effect running exactly once, which also fails on Fast Refresh, a page reload after a
network error, a second tab, or a mail scanner that opens the link before the user.

## Root cause

An operation that runs automatically when a page loads is **not repeatable**: verify
both checks the link and spends it. The ref guard and `isPending` hack around that on
the client; the fix belongs in the API contract.

Rule adopted: *what runs on page load must be idempotent; what consumes runs on a user
action.*

## Design

### Server

| Endpoint | Before | After |
| --- | --- | --- |
| `POST /auth/forgot-password/magic-link/verify` | checks the token, deletes the link, issues a `resetToken` | checks the token only — nothing is written or deleted. `200 { success: true }`. Any number of calls answer the same |
| `POST /auth/forgot-password/reset` | takes `resetToken` | takes **exactly one** of `resetToken` (OTP flow, unchanged) or `magicLinkToken` (magic-link flow). Consumes what it was given; on success clears both the reset token and the magic link of that email |

Why the magic-link flow needs no `resetToken`: the reset token exists to swap a weak
credential (a 6-digit OTP, brute-forceable without the verify lockout) for a strong one.
A magic-link token is already 64 random bytes — as strong as a reset token — so the
swap adds nothing and is exactly the step that made verify non-repeatable.

Rejected alternative: have verify return the *same* `resetToken` on every call. Reset
tokens are stored only as bcrypt hashes, so returning one again means storing it in
plaintext.

Details:

- A new `MagicLinkValidGuard` (`guards/magic-link-valid.guard.ts`) holds the one
  invariant "this email has this live link", used by verify and by reset. It throws
  401 `FORGOT_PASSWORD_MAGIC_LINK_INVALID`.
- Verify no longer calls `AuthExistsGuard.assert` first. That answered 401
  `FORGOT_PASSWORD_AUTH_NOT_FOUND` for an unknown email and `…_MAGIC_LINK_INVALID`
  for a known one — telling the two apart, which the send endpoint is careful not to
  do. Now every bad link is `FORGOT_PASSWORD_MAGIC_LINK_INVALID`; the failed-attempt
  audit is still recorded when the account exists.
- `ResetPasswordBodyDto` gains `magicLinkToken` (same 128-hex rules as verify); both
  tokens become optional and a class-level rule `HasExactlyOne` (reported as
  `field: ""`, `reason: "hasExactlyOne"`) requires one of them.
- Link lifetime is unchanged: 15 minutes from sending. The old flow allowed 15 minutes
  to open plus 10 to reset; the new one allows 15 in total, which is shorter.
- A link can now be checked repeatedly while it lives. Harmless: a valid check reveals
  nothing new, a wrong token is 128 random hex characters, and verify stays behind
  `forgotPasswordMagicLinkByIp`.

### Client

- `useVerifyForgotPasswordMagicLink` — a **`useQuery`** keyed by
  `["forgotPasswordMagicLink", email, token]`, `staleTime: Infinity`, no refetch on
  focus/reconnect, retry from the app default (5xx only). Query state lives in the
  cache by key, so StrictMode's remount re-attaches; concurrent mounts share one
  request. No `useEffect`, no ref guard.
- `useForgotPasswordReset` — the submit `useMutation` (a user action, where
  `isPending` is reliable). It sends `magicLinkToken` for `method=magic-link`,
  `resetToken` otherwise.
- `ForgotPasswordResetForm` renders by query state, one component per branch
  (`views.md`): verifying · link invalid (401 `FORGOT_PASSWORD_MAGIC_LINK_INVALID`, with
  a "Request a new link" action back to the options page) · could not verify (network /
  5xx, with "Try again" → `refetch()`, safe because nothing was consumed) · form.
- A reset answered with `FORGOT_PASSWORD_MAGIC_LINK_INVALID` or
  `FORGOT_PASSWORD_INVALID_RESET_TOKEN` (the link or token expired while the user was
  typing) switches the page to the "link invalid" state instead of a bare toast.
- `QueryCache.onError` honours `meta.skipGlobalErrorToast`, as `MutationCache` already
  does, so the page's own error state is not doubled by a global toast.

## Tests

- Server unit: verify answers the same twice and never clears the link; an unknown
  email gets `…_MAGIC_LINK_INVALID`; reset by `magicLinkToken` changes the password and
  clears link + reset token; a bad `magicLinkToken` is 401; the DTO's exactly-one rule.
- `automation-test` (REQ-PASSWORD-02):
  - TC-PASSWORD-080 rewritten — verify twice → 200 both times; reset with
    `magicLinkToken` → 200; the link is spent afterwards.
  - TC-PASSWORD-063 rewritten — the reset form opens from a link under the dev build's
    double mount (the user-visible symptom of this bug), instead of counting requests.
  - TC-PASSWORD-055 drops the "answer repeats with the first response" workaround.
  - New TC-PASSWORD-091 — reset body with both tokens or neither → 400 `hasExactlyOne`.
  - New TC-PASSWORD-092 — an unknown email's link answers the same 401 code as a wrong
    token.
  - BUG-PASSWORD-06 records this bug (fixed on this branch).

## Out of scope

- The forgot-password email still uses the **login** magic-link template ("Sign in with
  Magic Link"). Separate fix.
- `/login/verify-magic-link` has the same shape (mutation from a mount effect, link
  consumed by verify). Login verify issues session tokens, so it cannot simply be made
  read-only; it needs its own design (likely an explicit "Continue" step).
