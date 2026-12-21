# Ducker ID — one account and one launcher for a constellation of web apps

Ducker ID (Identity Management System) is the sign-in gateway and app portal for the owner's family of web apps. Users register once, sign in with a password, an email OTP or a magic link, and land on a dashboard that lists the apps they can open, plus their own login history, notifications and support tickets. Administrators use the same site to register apps, manage accounts and work the support inbox.

This repository is a monorepo: `client/` is the Next.js web UI, `server/` is the Express REST API. It was assembled from the two former repositories `web-store-apps` (client) and `api-web-store-apps` (api).

## Features

- **One email-first entry point for sign-in and sign-up**
  - Type your email on the login screen; known addresses go to the password step, unknown ones are sent a sign-up code automatically and continue into registration
- **Sign up with email verification**
  - A one-time code is emailed to you, with a resend option, and must be verified before the account exists
  - Finish by filling in your name and password, and tick the required checkbox accepting the terms
- **Three ways to sign in**
  - Email + password
  - One-time code sent to your email
  - Magic link sent to your email — clicking it signs you in
  - The alternative-methods screen lets you switch between them mid-flow
- **Account lockout and self-service unlock**
  - Too many wrong passwords locks the account temporarily and the message says how long
  - The lock message links to the `/login/unlock` screen: get a temporary password by email, sign in with it, then set a new password
- **Password recovery and change**
  - Forgot-password by one-time code or by magic link, then set a new password
  - Change your own password from the profile page
  - After an admin resets your password you are sent to a forced change-password screen and cannot use the rest of the site until you set a new one — the API enforces this too, refusing that session everywhere except change-password and sign-out
- **App launcher dashboard**
  - Home page greets you by time of day, and "Jump back in" shows the apps you actually opened last
  - Home page charts your sign-in activity per day over 7, 30 or 90 days, cut in your own timezone, and breaks it down by sign-in method and device
  - Every figure on Home links through to the matching filtered list — a day on the chart, a method, a device, or just the failed sign-ins
  - A ranking of the apps you open most, counted over the whole history
  - `/apps` lists every app you may open — your role's apps plus any exception an admin made for you — with text search, category filter, grid/list toggle and pagination
  - Opening a tile launches that app's own URL in a new tab
  - Header search finds apps as you type, with keyboard navigation, and opens one directly or jumps to the full list
- **Favourites**
  - Star or unstar any app from its tile
  - `/favorites` shows just your starred apps
- **Recently used**
  - Every Open button records the launch, and so does signing in to a satellite app through Ducker ID; `/recently-used` lists each app once, newest first, grouped by Today / Yesterday / This Week / Earlier with the last-opened time and open count
  - Search, infinite scroll, star an app from its row, remove one app with Undo, or clear the whole history after a confirmation
- **Login history**
  - Your own sign-in attempts with method, success/failure and the reason a failed one was refused, IP, country and city, device type, OS and browser, and an "Unusual sign-in" badge on anomalous rows
  - Each row shows where you signed in — Ducker ID itself or a satellite app over OIDC — and automatic SSO sign-ins from an existing session are recorded too, marked with an "Auto" badge; filter by app or by the SSO method
- **Notifications inbox**
  - Real events notify you: your password changed or was reset by an admin, your account was locked by wrong passwords, a sign-in came from a device or country you have not used before, or a new app joined your launcher
  - Unread badge and panel in the header, plus a full `/notifications` page grouped by date, with All / Unread / Read tabs and a filter by type (security, account, apps, system)
  - Click a notification to open what it is about and mark it read; an unusual sign-in offers "Not you? Change your password"
  - Shown in your language (English or Vietnamese) and the badge refreshes every minute
  - Mark a single notification or all of them as read
- **Support requests**
  - Submit a request from the support dialog anywhere in the app — as a signed-in user or as a guest
  - `/contacts/me` lists the requests you submitted with their ticket ID and status, and a read-only detail page
- **Your profile**
  - View and edit full name, phone, date of birth, gender and address
  - Clearing an optional field and saving removes it, and it stays empty after a reload
- **Language and appearance**
  - English and Vietnamese (Vietnamese pages under `/vi`), switched from the user menu
  - Light, dark or system theme
- **Admin — app registry**
  - `/admin/apps` lists registered apps with search, status and category filters and column controls
  - Create or edit an app: display name, description, icon URL, home URL, 1–5 ordered categories (with quick create), required roles, redirect URIs, post-logout redirect URIs, back-channel logout URI, grant and response types, scopes and token-endpoint auth method
  - A client ID and client secret are generated on creation; the secret is shown once, with a copy button
  - Activate or deactivate an app with a status switch
- **Admin — app access**
  - `/admin/entitlements` shows a user × app matrix for the users you pick: each user gets the apps their role allows by default
  - Edit any cell to grant an app beyond the role or revoke one despite it; exceptions carry a brass marker that says which way they go, and setting a cell back to the role default removes the exception
  - A revoked app disappears from the user's launcher, favourites and recently used, and signing in to it through Ducker ID is refused
  - The user is notified whenever their access to an app actually changes — granted (with a link to the app) or revoked
- **Admin — categories**
  - `/admin/categories` creates, renames and reorders categories, each named in English and Vietnamese; the slug follows the English name
  - Deleting a category moves apps that only belonged to it to one shared category or to a category chosen per app
- **Admin — user accounts**
  - `/admin/users` lists accounts with search plus role and status filters
  - Lock and unlock an account
  - Reset a user's password: a temporary password is issued and the user must change it at next sign-in
- **Admin — login history and support inbox**
  - `/admin/login-history` shows sign-in attempts across all accounts, with a detail page per entry
  - `/admin/contact` lists incoming support requests with a detail view and a `new → processing → resolved` status workflow; the detail shows who filed a signed-in request and the IP it came from
  - `/admin` is a landing page linking to each admin area, Categories included
  - Non-admins who open any `/admin` page are sent back to Home
- **Single sign-on for satellite apps (OpenID Connect)**
  - `/oauth/authorize`, `/oauth/token` and `/oauth/userinfo`, plus the discovery document at `/.well-known/openid-configuration` and public keys at `/.well-known/jwks.json`
  - Authorization Code with PKCE (S256), required for every client — authorization codes live 60 seconds and are single-use
  - A browser session cookie at the identity provider means an app you open while already signed in comes straight back, with no screen in between
  - `prompt=none` lets an app check for a session without ever showing a login screen
  - Apps register as confidential (issued a client secret) or public (no secret — for a browser-only app that cannot keep one)
  - ID and access tokens are signed RS256, so an app verifies them from the public JWKS without holding any secret
- **Operator tooling**
  - Swagger UI at `/api-docs` (and `/api-docs.json`) on the API
  - `/health` reports MongoDB and Redis status
  - Bull Board email-queue dashboard at `/admin/queues`, admin-only — it needs an admin's Bearer token

### Not built yet

These have a user interface but no working backend, or are named in `docs/project-goals.md` and not started. See `docs/unfinished-features.md`.

- **The rest of the OIDC surface** — `/oauth/introspect`, `/oauth/revoke` and refresh-token grants are not built, and there is no consent screen: an app a user is entitled to is authorized without being asked. `/oauth/logout` ends the identity-provider session but there is no back-channel logout, so an already-issued access token stays valid until it expires. The `oauth_consents` schema still has no routes.
- **Revocation inside a satellite app** — a user already inside a satellite app keeps it after being revoked until their access token expires (15 minutes).
- **Admin force logout** — the dialog and success toast are wired to a mock; there is no endpoint. Signing out now destroys the server-side session, so satellite apps stop getting new tokens, but an admin still cannot end someone else's session.
- **Billing** — `/billing` shows payment methods, invoices and usage from hardcoded data; the Add and Download buttons do nothing and there is no billing module on the server.
- **Smaller gaps** — the three stat badges on the profile card are hardcoded, as is the weekly-activity chart on the home page; the profile Danger Zone "delete account" button has no handler; avatar upload has no endpoint.

## Tech Stack

| Layer     | Stack                                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------ |
| Client    | Next.js 15.5 (App Router) · React 19 · TypeScript 5 · Tailwind CSS v4 · shadcn/ui + Radix · TanStack Query 5 · Zustand 5 · React Hook Form 7 + Zod 4 · next-intl 4 · Axios · Framer Motion |
| Server    | Node.js · Express 5 · TypeScript 5 · MongoDB with Mongoose 9 · Redis + BullMQ · cockatiel (retry, circuit breaker) · JWT + bcrypt · class-validator + class-transformer · i18next · Nodemailer + React Email · Winston · Swagger UI |
| Testing   | Jest 30 + ts-jest on the server — **144 suites / 1078 tests, all passing**. Playwright 1.60 in `automation-test/` — **1306 tests** (776 UI E2E + 529 API + seed) proving 992 test cases over 149 requirements, plus 32 unit tests of its own config; last run 2026-10-15, module by module: 0 unexpected failures, 0 open bugs (the 53 it had logged were fixed on 2026-10-15) (needs a running client, server, MongoDB and Redis — see `automation-test/README.md`) |
| Tooling   | pnpm · ESLint · Prettier · Husky pre-commit running lint-staged in both `client/` and `server/` · Docker Compose · GitHub Actions (lint, type-check, format and unit tests per changed package → build → Trivy scan → push to ghcr.io) |

## Running

Two ways to run it: the whole stack in Docker, or each piece directly on your machine.

### With Docker

`compose.yaml` starts MongoDB (as replica set `rs0`, initiated by its own healthcheck), Redis, the server and the client, each waiting for the one before it to be healthy.

```bash
cp server/.env.docker.example server/.env.docker   # then fill in the three JWT secrets and the Gmail SMTP login:
openssl rand -base64 48                            # one per JWT secret, at least 32 characters
docker compose up -d --build                       # client on http://localhost:3000, API on http://localhost:5000
docker compose down                                # data stays in the mongodata / redisdata volumes
```

For server development, `compose.dev.yaml` layers hot reload on top: it runs the server from the build stage with nodemon and syncs `server/src` into the container on every save. The production image has no `pnpm` or `ts-node`, so seeding and migrations run through this dev setup:

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d --build
docker compose -f compose.yaml -f compose.dev.yaml watch            # keep running while you edit server/src
docker compose -f compose.yaml -f compose.dev.yaml run --rm server pnpm seed
```

The stack is for local use only: it runs the server with `NODE_ENV=development` (so the production-only checks below are skipped), binds ports to `127.0.0.1`, and delivers one-time-code emails only when `USERNAME_EMAIL` / `PASSWORD_EMAIL` (a Gmail account and app password) are filled in `server/.env.docker`.

`server/.env.docker` never reaches git or an image. Compose mounts it as a secret and the server's entrypoint loads it into the Node process alone, so the secrets do not show in `docker inspect`, `docker compose config` or `docker exec … printenv`. That is also why seeding uses `run` rather than `exec`: `exec` skips the entrypoint, so the seed script would start without the JWT secrets and stop with a `ConfigError`.

### Directly on your machine

MongoDB and Redis must be running locally. MongoDB has to run as a replica set, because sign-up, sign-in and category moves use transactions: start `mongod --replSet rs0`, run `rs.initiate()` once in `mongosh`, and keep `?replicaSet=rs0` in `DB_URL`.

**1. Hooks (once, at the repo root)**

```bash
pnpm install          # installs husky only — the root package has no app dependencies
```

**2. Server** — from `server/`

```bash
cp .env.example .env  # then fill in the values
pnpm install
pnpm seed             # optional: seed apps, categories, users, contacts, notifications
pnpm dev              # API on http://localhost:5000, Swagger UI at /api-docs
```

Required environment variables are listed in `server/.env.example`: `APP_PORT`, `CLIENT_URL`, `CORS_ORIGINS`, `TRUST_PROXY`, `DB_URL` / `DB_NAME` (plus optional `DB_*` pool and timeout tuning), `REDIS_URL`, `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` / `JWT_ID_SECRET`, and `USERNAME_EMAIL` / `PASSWORD_EMAIL` for outgoing mail. The server validates them at boot and refuses to start with a list of every invalid variable; production additionally requires 32-character JWT secrets, the OIDC signing key pair, SMTP credentials and explicit `CLIENT_URL` / `OIDC_ISSUER`. Mongoose creates collections and indexes on boot, `pnpm seed` / `pnpm seed:clear` manage sample data, and `pnpm migrate up` applies data migrations to an existing database (see `server/src/database/migrations/README.md`).

**3. Client** — from `client/`

```bash
cp .env.example .env.local
pnpm install
pnpm dev              # http://localhost:3000
```

`client/.env.example` covers `NEXT_PUBLIC_API_PREFIX`, `API_SERVER_URL` (the backend origin that `next.config.ts` rewrites the API prefix to), and `NEXT_PUBLIC_SITE_URL`.

**4. Tests**

```bash
cd server && pnpm test     # Jest unit tests — no database needed

cd automation-test         # Playwright regression suite — needs client, server, MongoDB and Redis up and the DB seeded
pnpm install && pnpm exec playwright install chromium
cp .env.example .env       # overrides only — URLs, Redis and Mongo are read from client/ and server/
pnpm test                  # or test:smoke, test:e2e, test:api, test:unit — see automation-test/README.md
```

## Project structure

```
.
├── client/                     # Next.js web UI
│   ├── src/
│   │   ├── app/[locale]/       # App Router: (public) auth pages, (private) dashboard/settings/admin
│   │   ├── views/              # One folder per page — the actual screens
│   │   ├── components/         # Shared UI, incl. shadcn primitives in components/ui
│   │   ├── layouts/            # Shells and guards: AppHeader, DashboardLayout, AdminLayout, AuthGuardLayout
│   │   ├── requests/           # Typed API callers, one file per feature
│   │   ├── hooks/ stores/      # React Query hooks; Zustand client state
│   │   ├── forms/ schemas/     # Form definitions and Zod validation
│   │   ├── locales/            # en/ and vi/ message catalogues
│   │   ├── mocks/              # Placeholder data for the not-yet-built features above
│   │   ├── ghosts/             # Headless side-effect components (e.g. TokenRefresher)
│   │   ├── dataSources/ constants/ contexts/ i18n/ libs/ types/ utils/
│   │   └── middleware.ts       # Locale routing
│   └── public/
├── server/                     # Express REST API, mounted under /api/v1
│   ├── src/
│   │   ├── app.ts server.ts    # Express wiring; boot with graceful shutdown
│   │   ├── loaders/            # Composition root: connect infrastructure → services/queues → modules → mount HTTP
│   │   ├── modules/            # Feature modules (controller/service/repository; only oauth keeps a routes file)
│   │   │                       #   auth: signup, login, logout, token, unlock-account,
│   │   │                       #   forgot-password, change-password, authentication
│   │   │                       #   product: user, web-app, favorite, login-history,
│   │   │                       #   notification, contact-admin, entitlement
│   │   │                       #   schema-only stub: oauth-consent
│   │   ├── models/             # Mongoose schemas
│   │   ├── middlewares/        # Guards, validation pipes, rate limiter, error handler
│   │   ├── validators/         # Shared validation decorators and base request DTOs
│   │   ├── services/           # Email (Nodemailer + React Email) and BullMQ queue
│   │   ├── database/           # MongoDB and Redis connections, seeders
│   │   ├── libs/ i18n/ common/ constants/ types/ utils/
│   ├── test/                   # Jest factories, helpers and mocks
│   └── postman-collection.json # hand-maintained, not generated (covers OIDC and /health too); /api-docs.json is the source of truth for /api/v1 and Postman can import it
├── automation-test/            # Playwright regression suite: UI e2e + API, run on request
│   ├── CLAUDE.md               # Suite conventions (layers, tags, formats, hard rules)
│   └── src/                    # docs/ (requirements + decisions per module), test-cases/, defects/,
│                               # config/ utils/ data/ api/ stores/ pages/ components/ fixtures/, tests/{setup,e2e,api}/
├── docs/
│   ├── project-goals.md        # Scope, goals, non-goals, MVP roadmap
│   ├── erd.md                  # Target MongoDB schema
│   ├── unfinished-features.md  # Backlog of UI-without-API features
│   ├── specs/<feature>/        # Per-feature design, plan and security notes
│   ├── adr/                    # Architecture decision records
│   └── ui-designs/
├── .github/workflows/ci.yml    # Changed packages only: verify → build → Trivy → push to ghcr.io as `latest` + CalVer (on main)
├── .husky/pre-commit           # Runs lint-staged in client/, server/ and automation-test/
├── compose.yaml                # Whole stack in Docker: mongo (replica set), redis, server, client
├── compose.dev.yaml            # Override: server hot reload, used for seeding in Docker
└── package.json                # Root: husky only
```
