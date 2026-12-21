# CDID Rim Showcase

A public catalog of custom Roblox rims for Car Driving Indonesia (CDID), managed by a single owner. Visitors browse rims visually, search and filter by specification, and copy a rim's Roblox Asset ID with one button. No account needed.

> Unofficial fan site. Not affiliated with Roblox or Car Driving Indonesia.

## Features

**Public**
- Card grid of published rims, newest first
- Search by wheel name and brand (case-insensitive, multi-word)
- Filters by brand, color, surface finish, lugs pattern, construction, profile, and categories (OR within a group, AND across groups)
- One-click Copy Asset ID with a manual-copy fallback when the clipboard is blocked
- `/rims/<slug>` deep links open the catalog with that rim highlighted
- Light and dark theme, English and Indonesian interface

**Admin (owner only)**
- Sign in with Supabase Auth, access limited to users listed in `public.admins`
- Create, edit, publish/unpublish, and delete rims
- Manage brands, colors, finishes, and categories
- Image upload: one source image becomes a full preview and a thumbnail (WebP)

## Tech stack

- Next.js (App Router), React, TypeScript, Tailwind CSS
- Supabase: PostgreSQL, Auth, Storage (Row Level Security on every table)
- Hosting: Vercel

## Getting started

### Prerequisites
- Node.js (current LTS) and npm
- A Supabase project

### 1. Install

```bash
npm install
```

### 2. Environment variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Only the publishable key is used by the app. Never put secret keys in `NEXT_PUBLIC_` variables or commit `.env*` files.

### 3. Database

In the Supabase SQL Editor, run the files in `supabase/` in the order described in `supabase/README.md`:

1. `migrations/0001_init.sql` (schema, RLS, `is_admin()`)
2. Storage migration (the `rim-images` bucket and its policies)
3. `seed.sql` (master data, safe to re-run)
4. `verify.sql` (checks that RLS and constraints behave as expected)

### 4. Create the owner account

1. In Supabase Auth, disable public sign-ups.
2. Create one user manually (email and password).
3. Insert that user's id into `public.admins` using the SQL editor.

### 5. Run

```bash
npm run dev
```

Open http://localhost:3000. The admin lives at `/admin`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | Lint |
| `npm run typecheck` | Type check |

## Project structure

```
docs/            PRD, SRS, design docs, and per-stage specs
supabase/        SQL: migrations, seed, verify
src/app/         Routes (public pages and /admin)
src/lib/         Supabase clients, auth helper, catalog and rim logic, storage, i18n
```

Start with `docs/PRD.md` for product intent and `docs/SRS.md` for the data model, RLS, and decisions. Work is organized in stages, with one spec per stage under `docs/stages/`.

## Security notes

- Authorization is enforced on the server (`requireAdmin()` in every admin page and server action) and by RLS, not by hiding URLs.
- The public site reads data with the publishable key only; RLS ensures that only published rims are visible.
- The Roblox Asset ID is public data. Not printing it as card text is a UI choice, not protection.
- Admin pages are `noindex`.

## Backup

Export Supabase data (CSV or dump) about once a month and after big changes. Keep your original source images on your own device.

## License

TBD.
