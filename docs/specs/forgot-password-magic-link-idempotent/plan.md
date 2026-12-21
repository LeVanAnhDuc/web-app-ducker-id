# Plan — forgot password by magic link, idempotent verify

Design: `design.md` (same folder). One branch, one PR; server, client and
`automation-test` change together because the verify response and the reset body change
shape.

## 1. Server (TDD — spec first, see it fail, then code)

1. `validators/decorators/rules.ts` — `HasExactlyOne(keys, options)` class decorator,
   reported as `field: ""`, `reason: "hasExactlyOne"`; case in `decorators.spec.ts`.
2. `guards/magic-link-valid.guard.ts` — `MagicLinkValidGuard.assert(email, token)`,
   401 `FORGOT_PASSWORD_MAGIC_LINK_INVALID`; export from `guards/index.ts`.
3. `verifyLink` — token check only through the guard, audit when the account exists,
   no `cleanupAll`, no reset token. `VerifyMagicLinkResponseDto` drops `resetToken`.
   The strategy no longer needs `ResetTokenRepository`.
4. `ResetPasswordBodyDto` — `resetToken?` / `magicLinkToken?` + `HasExactlyOne`;
   i18n keys in `forgotPassword` (en + vi).
5. `ForgotPasswordService.resetPassword` — check whichever token was sent, update the
   password, then clear both the reset token and the magic-link data.
6. Module wiring, controller descriptions, OpenAPI fixture `ACCEPTED_DIFFS`, DTO
   snapshots, Postman collection (verify/reset examples).
7. `pnpm format && pnpm lint:fix && pnpm lint && pnpm type-check && pnpm test`.

## 2. Client

1. `types/ForgotPassword` — verify answers `{ success }`; reset payload takes one token.
2. `requests/forgotPassword.ts` — `forgotPasswordReset(payload)`.
3. `libs/query-client.ts` — `QueryCache.onError` honours `meta.skipGlobalErrorToast`.
4. `constants/errorCodes.ts` — the two forgot-password codes.
5. `views/ForgotPasswords/ForgotPasswordReset/hooks/` — `useVerifyForgotPasswordMagicLink`
   (`useQuery`), `useForgotPasswordReset` (submit mutation only).
6. Form split per branch: `ResetLinkVerifying`, `ResetLinkInvalid`, `ResetLinkError`,
   form. Locale keys en + vi.
7. `pnpm format && pnpm lint:fix && pnpm lint && pnpm exec tsc --noEmit`.

## 3. automation-test

1. `api/forgot-password.client.ts` — reset by magic-link token.
2. TC-PASSWORD-080 / -063 / -055 rewritten, TC-PASSWORD-091 / -092 added,
   BUG-PASSWORD-06 recorded as fixed; specs follow.
3. `pnpm typecheck && pnpm coverage:check --write`. A full run needs the dedicated e2e
   stack (seeded DB, `:5600` / `:3600`) — record in the PR whether it ran.
