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

## Roles & permissions

The `user` table has exactly three roles, and the dashboard enforces them
**server-side** (not just by hiding UI — every page and every mutating
server action independently checks the session):

| Role | Access |
|---|---|
| `owner` (**Admin**) | Full super-user access: manage every tenant, user, card, gift, redemption, news post, notification, and master-data table. |
| `tenant` (**Tenant staff**) | Signed-in, but locked to the single shop they're linked to (via `user_tenant`). Report-only: can view their own tenant profile, branches, cards, gifts, and redemptions — no create/edit/delete anywhere. Can view customer profiles, but **only** for customers who have collected at least one stamp at their shop (checked directly against the `stamp` table, not just filtered in a list). Tenant/News Feed/Notifications/Master Data management, and all other tenants' data, are inaccessible — direct URLs to another tenant's records redirect away. |
| `client` | Mobile-app end customers. Rejected at login — cannot sign in to this dashboard at all. |

A `tenant`-role account is linked to its shop via the **first** `user_tenant`
row found for that `user_id`. If an account has no `user_tenant` row, they see
an empty/zero-access dashboard rather than an error — ask an admin to add the
membership row.

`lib/authz.ts` is the single source of truth for this: `requireAdmin()` is
called at the top of every mutating server action and every admin-only page;
`requireSessionUser()` is used on scoped pages that both roles can reach but
render differently.

## What's built

- **Auth** — login screen at `/login`, session-protected `/dashboard/*` via
  middleware, role-aware sidebar (Admins get everything; Tenant staff get a
  deliberately smaller set of report-style views).
- **Overview** — Admins see network-wide KPIs; Tenant staff see the same
  shape of dashboard scoped to just their own shop.
- **Tenant & Branch management**
  - Admin: full CRUD — list/search/filter, create, edit, enable/disable,
    delete tenants; add/edit/remove branches inline
  - Tenant staff: read-only view of their own shop only, via **My Shop** in
    the sidebar (`/dashboard/my-shop` → resolves to their tenant)
- **User management**
  - Admin: full CRUD at `/dashboard/users` — create staff/customer accounts
    (`owner`, `tenant`, `client` roles), bcrypt-hashed passwords, lock/disable/delete
  - Tenant staff: read-only view, labeled **Customers**, scoped to only the
    users who've collected a stamp at their shop
- **Gift catalog**
  - Admin: full CRUD at `/dashboard/gifts`
  - Tenant staff: read-only, scoped to their own tenant's gifts
  - Note: `gift_status` is stored as a raw code in your data (existing rows
    all use `"0"`) — kept as a free-text code rather than guessing at
    active/inactive semantics; confirm the convention your mobile app expects
- **Stamp cards**
  - Admin: full CRUD at `/dashboard/cards`
  - Tenant staff: read-only, scoped to their own tenant's cards
- **Redemptions** — Admin sees all, Tenant staff sees only their own shop's.
- **News Feed** — full CRUD at `/dashboard/news-feed`, Admin only.
  Create/edit posts (title, body, image path, optional link URL, optional
  single-tenant audience or "all tenants", banner flag, display/end dates).
  Hide (soft-delete via `delete_flag`) or permanently delete.
- **Notifications / Master Data** (Business Categories, Card
  Templates) — Admin only; not shown to Tenant staff at all.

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
  news-feed.ts                server actions: news feed post CRUD
components/                  Sidebar, Topbar, forms, panels, danger zones
lib/
  prisma.ts                  Prisma client singleton
  auth.ts                    NextAuth config
  format.ts                  date/text helpers
prisma/schema.prisma         schema mirroring the real dcolar DB
```
