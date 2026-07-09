# dcolar Merchant Console

A Next.js 14 (App Router) admin dashboard for the **dcolar** loyalty stamp-card
platform, built directly against your existing Postgres schema (from
`dcolar_db_backup_20260617.sql`).

## Stack

- **Next.js 14** (App Router, Server Actions)
- **Prisma** — schema mapped 1:1 to the real tables/columns (no migration needed)
- **NextAuth (Credentials)** — signs in against the existing `"user"` table,
  comparing bcrypt hashes already stored in `password_hash`
- **Tailwind CSS** — custom "ink / stamp" design tokens

## What's built

- **Auth** — login screen at `/login`, session-protected `/dashboard/*` via
  middleware. Only users with `role IN ('owner', 'tenant', 'admin')` can sign
  in (mobile-app `client` accounts are rejected). Adjust `ALLOWED_ROLES` in
  `lib/auth.ts` if you add a dedicated staff/admin role later.
- **Overview** — network-wide KPIs (merchants, branches, customers, active
  cards, gifts, redemptions) plus recent activity.
- **Tenant & Branch management (full CRUD)**
  - List/search/filter tenants (`/dashboard/tenants`)
  - Create tenant (`/dashboard/tenants/new`)
  - Edit tenant profile, loyalty-card setup, and branding
    (`/dashboard/tenants/[id]`)
  - Add / edit / remove branches (`tenant_address`) inline on the tenant page
  - Enable/disable (soft-delete via `delete_flag`) or permanently delete a
    tenant
- **User management (full CRUD)** — `/dashboard/users`
  - Create staff/customer accounts (`owner`, `tenant`, `admin`, `client`
    roles); passwords are bcrypt-hashed the same way as your existing data
  - Edit profile, role, lock status; password field is optional on edit
    (leave blank to keep the current one)
  - Disable (soft-delete) or permanently delete an account
- **Gift catalog (full CRUD)** — `/dashboard/gifts`
  - Create/edit gifts tied to a tenant, with stamp requirement and image path
  - Delete (this table has no soft-delete flag, so deletion is permanent)
  - Note: `gift_status` is stored as a raw code in your data (existing rows
    all use `"0"`) — the form keeps it as a free-text code rather than
    guessing at active/inactive semantics; confirm the convention your
    mobile app expects before relying on it
- **Stamp cards (full CRUD)** — `/dashboard/cards`
  - Manually issue/edit cards: tenant, customer, template, stamp progress,
    status (Active/Full/Used/Expired), expiry
  - Delete a card, or just set it to Expired to void it non-destructively
- **Read views** for the remaining tables: Redemptions, News Feed,
  Notifications (templates + send history). Same pattern as above — say the
  word and I'll extend these to full CRUD too.

## Getting started

```bash
cp .env.example .env
# edit .env — point DATABASE_URL at your existing dcolar Postgres instance

npm install
npm run prisma:generate
npm run dev
```

Then sign in at `http://localhost:3000/login` using any existing `user` row
whose `role` is `owner` or `tenant` (e.g. one of the merchant accounts already
in your backup) and its real password — the app compares against the bcrypt
hash already in `password_hash`, nothing to re-hash or migrate.

Generate `NEXTAUTH_SECRET` with:

```bash
openssl rand -base64 32
```

## Notes on the schema mapping

- The dump has **no foreign-key constraints** — `tenant_id`, `user_id`, etc.
  are plain `varchar` app-level keys, not enforced FKs. The dashboard joins
  these in application code (Prisma queries), matching how the existing
  system already works. If you'd like real FKs added, I can generate a
  migration for that.
- `card_template_front`, `card_template_bg`, `stamp_path`, and
  `tenant_image` are stored as path/URL strings in the DB (no file-upload
  pipeline was in the schema). The forms currently take these as plain text
  fields — wire up actual file upload (e.g. to S3/Cloud Storage) whenever
  you're ready and I'll swap the inputs for real uploaders.
- `card_status_master` values in your data are `ACTIVE / FULL / USED /
  EXPIRED` (ids 1–4) — this is hardcoded in `app/dashboard/cards/page.tsx`
  for the status badges; swap to a live query if the IDs can change.

## Project structure

```
app/
  login/                     sign-in screen
  dashboard/
    layout.tsx               sidebar shell + auth guard
    page.tsx                 overview / KPIs
    tenants/                 full CRUD (list, new, [id] detail+edit)
    users/ cards/ gifts/ redemptions/ news-feed/ notifications/   read views
actions/
  tenants.ts                 server actions: tenant + branch CRUD
  users.ts                   server actions: user CRUD (bcrypt hashing)
  gifts.ts                   server actions: gift CRUD
  cards.ts                   server actions: stamp card CRUD
components/                  Sidebar, Topbar, forms, panels, danger zones
lib/
  prisma.ts                  Prisma client singleton
  auth.ts                    NextAuth config
  format.ts                  date/text helpers
prisma/schema.prisma         schema mirroring the real dcolar DB
```
