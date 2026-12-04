# URM Panel — frontend

User & Role Management web client. React 18 + TypeScript + Vite, built with
Feature-Sliced Design. The backend (NestJS BFF + Keycloak + PostgreSQL) lives in
[central-bank-task-backend](https://github.com/Uzwebprogram/central-bank-task-backend).

## Features

- Sign in through Keycloak (OIDC code flow + PKCE handled by the backend). The
  browser never holds access or refresh tokens: the session is an
  `HttpOnly; Secure; SameSite=Strict` cookie, writes carry a CSRF token.
- Role-based access: `ADMIN`, `PAYMENT`, `REPORTS`. Routes are guarded with
  `PrivateRoute`, parts of a page with `PrivateComponent`. The server checks
  every request again, the UI only decides what is shown.
- Users: list with search, role/status filters, sorting, pagination (all kept in
  the URL), create / edit with client + server validation, block, delete,
  CSV export.
- Payments and reports pages with stats, filters and a monthly chart.
- Audit log, active sessions, "sign out other sessions".
- Three languages: O'zbekcha, Русский, English (`?lang=ru` also works).
- Light / dark / system theme, six preset colours + custom colour with a
  contrast check, compact mode, corner radius.

## Stack

| Area | Choice |
| --- | --- |
| UI | React 18, Ant Design 5 (themed via tokens), CSS Modules, lucide icons, Montserrat |
| Data | TanStack Query 5, axios |
| State | zustand (session in memory only, theme persisted) |
| Routing | react-router 6 data router, lazy pages |
| i18n | i18next + react-i18next, typed keys, dayjs locales |
| Tests | Vitest, Testing Library, MSW |
| Lint | ESLint 9 (typescript-eslint, react-hooks, boundaries for FSD), Prettier, husky + lint-staged |

## Project structure

```
src/
  app/        providers, router, global styles
  pages/      route screens (login, dashboard, users, user-form, payments, …)
  widgets/    app layout, users table, monthly chart, active sessions
  features/   auth, user-upsert, user-delete, user-status, users-filter,
              theme-switcher, language-switcher
  entities/   session, user, role, payment, report, audit, theme
  shared/     api client, config, contracts, i18n, lib, ui kit
  mocks/      MSW handlers used by tests and the demo build
```

Layers only import from layers below them, and slices are imported through
their `index.ts`. ESLint (`eslint-plugin-boundaries`) enforces both rules.

## Getting started

```bash
nvm use            # Node 22
corepack enable
pnpm install
pnpm dev           # http://localhost:5173
                   # /api -> http://localhost:3000 (API), /auth -> http://localhost:8081 (Keycloak)
```

The full stack (Keycloak, API, nginx) can also be started with docker compose
from the backend repository; it builds this app into the nginx image.

Without the backend running, start the demo mode with the in-browser mock API:

```bash
VITE_DEMO_MODE=true pnpm dev
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | dev server |
| `pnpm build` | type check + production build |
| `pnpm test` | unit and component tests |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript only |

## Demo build

The Vercel deployment serves only the static app, so it is built with
`VITE_DEMO_MODE=true`: requests to `/api/v1` are answered by a Mock Service
Worker that follows the same contract, error codes and role checks as the real
API. Demo data lives in `sessionStorage` and resets when the tab is closed.

Demo accounts (one click on the login page):

| Email | Roles |
| --- | --- |
| admin@bank.uz | ADMIN |
| aziz.karimov@bank.uz | PAYMENT |
| dilnoza.yusupova@bank.uz | REPORTS |
| sardor.t@bank.uz | PAYMENT, REPORTS |
| jasur.m@bank.uz | blocked |

In the full setup (docker compose from the backend repo) the same accounts sign
in through Keycloak with the password `Demo@2026`.
