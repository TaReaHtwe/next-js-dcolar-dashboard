# DCOLAR dashboard

Next.js dashboard backed by the existing DCOLAR Java API and PostgreSQL database. Flutter customer and merchant apps keep using the same API.

## Local Docker setup

Prerequisites: existing `postgres-18` container with `dcolar_refresh`, the updated `dcolar-api` container on Docker network `dcolar-local`, and `backend/.env.local`. Apply backend migrations through `007_dashboard_audit.sql` and build/deploy the backend before using dashboard writes.

```sh
python3 scripts/setup-local.py
docker compose build
docker compose up -d
```

Open http://localhost:3000. Local test administrator: `__dashboard_admin`, password `LocalDashboard1!`, role **Administrator / owner**. This fixture is for the local test database only; do not create it in production. The setup script never overwrites an existing account. It rotates the reporting database password, so recreate the dashboard container after rerunning it.

The setup writes a private `.env.local` (not committed). For other environments copy `.env.example`, use a unique session secret, HTTPS with `COOKIE_SECURE=true`, exact public `DASHBOARD_ORIGIN`, and a SELECT-only database role that cannot read password hashes. Docker binds port 3000 to loopback. Do not expose this local fixture environment publicly.

## Functions

- Owner dashboard: shops and branches, customer/staff accounts and assignment, stamp cards, gifts, redemption history, news, business categories, card templates, notifications, reports, audit trail.
- Merchant dashboard: read access restricted to its active shop membership; all administrative writes require owner authorization in the API.
- API-backed sign-in, encrypted HttpOnly session, token refresh, logout and revoked-session handling.
- Visual stamp editor: upload PNG/JPEG/WebP (converted to WebP), place ordered stamp centers, edit coordinates and preview earned stamps. Positions use original template pixels; stamps measure 45 × 45 template pixels. Flutter scales positions and stamp size to its rendered card. In-use layouts are protected; create a new template to change them.
- Gift requirements count completed cards. Active gift status is 0, hidden is 1. Redeemed cards cannot be edited by dashboard corrections; other corrections require an audit reason.
- Date-filtered reports and CSV exports (maximum 5,000 rows). Displayed business timestamps use Myanmar time. Paginated operational lists use 50 rows.
- Users, stamp cards, gifts and redemptions support combined search and filters. Owners can filter users by role, status and shop assignment, including unassigned accounts. The other lists offer shop and status filters where applicable, and redemptions also support user, gift and UTC date ranges. Merchant access remains restricted to the active shop. Apply or clear filters to return to the first page.
- Notification drafts and explicit send confirmation. Saving a draft does not send it. Actual push delivery requires configured provider credentials and delivery enabled in the API.

## Architecture

Browser → Next.js server → Java admin API for every mutation. API validates the actor and business rules and records changes in `dashboard_audit`. Prisma is used only for reporting through a SELECT-only database account; the schema excludes password hashes. API credentials and refresh tokens are never exposed to browser JavaScript. Owner changes to credentials, roles, lock status, or shop assignment revoke affected sessions.

Do not run Prisma migrations/db push against the shared API database. SQL migrations under `backend/db/migrations` own the schema.

## Verification (2026-11-07)

- Dashboard: `npm test` (9 tests), `npm run lint` (TypeScript), production Docker build.
- Backend: 68 tests passed with PostgreSQL integration enabled, including audit, credential revocation, notification arrays and template validation.
- Flutter: focused stamp image scaling regression passed.
- Visible browser: owner sign-in, category create/update and audit details, notification draft save, PNG upload and three-position template save, reports and CSV download.

Test data is prefixed `__dashboard_`. Real SMS/push delivery, physical-device rendering and a production deployment are not verified by these checks. Existing operational fixtures remain in the local database. The original API container was retained stopped as a rollback copy.
