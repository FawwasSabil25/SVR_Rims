# CDID Rim Showcase: SRS-lite

Status: living document. Sections are added stage by stage. Source of truth for product intent is `docs/PRD.md` (v0.3). If this file and the PRD disagree, stop and ask the owner.

## 1. Decisions

| # | Decision |
| --- | --- |
| D1 | Slug is generated from Wheel Name (lowercase, hyphens). On collision append `-2`, `-3`. Slug does not change when the name is edited. The owner may edit it manually. |
| D2 | Lugs Pattern, Rim Construction, Rim Profile, Status, and Tag kind are Postgres enums. Color, Surface Finish, Brand, and Tag are tables managed from the admin dashboard. |
| D3 | Roblox Asset ID is stored as text and validated as digits only. |
| D4 | Write access is granted by membership in the `admins` table, checked by `public.is_admin()` inside RLS policies. |
| D5 | Asset ID is public by design. It is returned with catalog data. Hiding its text in the UI is a UI choice only. |
| D6 | Color, Finish, Lugs, Construction, Profile may be NULL (Unknown). Required: name, asset_id, status. Image is required before publishing (enforced in the app, Stage 4 and 5). |
| D7 | Master-data foreign keys use `on delete restrict`: a color, finish, or brand that is in use cannot be deleted. |
| D8 | Delete of a rim is permanent. Hiding is done with status `draft`. |

## 2. Data model

Reference schema. The migration must follow this exactly. Any deviation needs owner approval.

```sql
-- enums
create type public.lugs_pattern as enum ('4_lugs', '5_lugs', '6_lugs', 'centerlocks');
create type public.rim_construction as enum ('monoblock', '2_piece', '3_piece');
create type public.rim_profile as enum ('flat', 'dish', 'deep_dish');
create type public.rim_status as enum ('draft', 'published');
create type public.tag_kind as enum ('build', 'style');

-- admins: owner membership
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- master data
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

create table public.colors (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) > 0),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.finishes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) > 0),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  kind public.tag_kind not null,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now(),
  unique (kind, name)
);

-- rims
create table public.rims (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  asset_id text not null check (asset_id ~ '^[0-9]+$'),
  image_key text,   -- full preview object key (R2), filled in Stage 5
  thumb_key text,   -- thumbnail object key (R2), filled in Stage 5
  color_id uuid references public.colors (id) on delete restrict,
  finish_id uuid references public.finishes (id) on delete restrict,
  brand_id uuid references public.brands (id) on delete restrict,
  lugs_pattern public.lugs_pattern,
  construction public.rim_construction,
  profile public.rim_profile,
  status public.rim_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index rims_status_created_idx on public.rims (status, created_at desc);
create index rims_color_idx on public.rims (color_id);
create index rims_finish_idx on public.rims (finish_id);
create index rims_brand_idx on public.rims (brand_id);

-- rim <-> tag (many to many)
create table public.rim_tags (
  rim_id uuid not null references public.rims (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (rim_id, tag_id)
);

create index rim_tags_tag_idx on public.rim_tags (tag_id);

-- updated_at trigger
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger rims_set_updated_at
before update on public.rims
for each row execute function public.set_updated_at();
```

## 3. Row Level Security

Every table has RLS enabled. No table is ever left without RLS.

```sql
-- admin check
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

-- admins: RLS on, NO policies. Rows are managed only via the SQL editor or the secret key.
alter table public.admins enable row level security;

-- master tables: public read, admin write. Repeat this block for
-- brands, colors, finishes, and tags (four tables).
alter table public.brands enable row level security;
create policy "brands_read" on public.brands
  for select using (true);
create policy "brands_admin_write" on public.brands
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- rims: public sees only published; admin sees and writes everything
alter table public.rims enable row level security;
create policy "rims_read" on public.rims
  for select using (status = 'published' or public.is_admin());
create policy "rims_admin_write" on public.rims
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- rim_tags: public sees links of published rims only
alter table public.rim_tags enable row level security;
create policy "rim_tags_read" on public.rim_tags
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.rims r
      where r.id = rim_id and r.status = 'published'
    )
  );
create policy "rim_tags_admin_write" on public.rim_tags
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
```

## 4. Seed data

Master data only, no rims. Use `on conflict do nothing` so the seed can be re-run.

- Colors: Silver, Black, White, Bronze, Gold, Blue, Red, Gunmetal, Other.
- Finishes: Chrome, Polished, Matte, Glossy, Brushed, Satin, Anodized, Other.
- Build tags: Track, Street, Offroad, Rally, Motorsport.
- Style tags: OEM, Stance, VIP.

`sort_order` follows the order above (0, 1, 2, ...).

## 5. Admin authentication and route protection (Stage 2)

### 5.1 Goal

The owner can sign in and out. Everything under `/admin` is reachable only by a signed-in user who is listed in `public.admins`. Everyone else is redirected.

### 5.2 Implementation

**Supabase clients**

- `src/lib/supabase/client.ts`: Browser client using `createBrowserClient` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- `src/lib/supabase/server.ts`: Server client using `createServerClient` with cookie-based session management via `next/headers`.
- `src/lib/supabase/proxy.ts`: Request proxy helper for `app/proxy.ts` to refresh session cookies.

**Route protection**

- `app/proxy.ts`: Request proxy that refreshes session cookies and redirects unauthenticated requests for `/admin/*` to `/admin/login`. This is a convenience layer, not the security boundary.
- `app/admin/login/page.tsx`: Email + password form. Uses `app/admin/login/actions.ts` server action for sign-in. Generic error message on failure (no hint whether email exists). Redirects to `/admin` on success.
- `app/admin/layout.tsx`: Server-side check of `supabase.auth.getUser()` and `admins` table membership. Redirects to `/admin/login` on failure. Uses `force-dynamic` to bypass static generation. Metadata exports `robots: { index: false, follow: false }` for `noindex`.
- `app/admin/logout/actions.ts`: Server action for sign-out, linked from admin layout.
- `app/admin/page.tsx`: Placeholder dashboard.

**Security**

- Authorization enforced on server (layout and future admin server actions), not URL hiding.
- `SUPABASE_SECRET_KEY` never used in `src/`.
- No password/token logging.
- RLS policies on `admins` table restrict write access to the secret key only.

### 5.3 Acceptance criteria (Stage 2)

1. Visiting `/admin` while signed out redirects to `/admin/login`.
2. Signing in with the owner account reaches `/admin` and shows the placeholder dashboard.
3. Signing out returns to `/admin/login`, and `/admin` is blocked again.
4. A signed-in user NOT in `public.admins` cannot see `/admin` (redirected).
5. Wrong password shows a generic error and does not reveal whether the email exists.
6. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing.
7. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

### 5.4 Out of scope

- No sign-up page, password reset, OAuth, or magic links.
- No CRUD or admin features beyond the placeholder dashboard.
- No custom rate limiting (Supabase Auth has its own limits).

## 6. Master data admin (Stage 3)

### 6.1 Goal

The owner can add, rename, reorder (where applicable), and delete brands, colors, finishes, and tags from the admin dashboard. These lists feed the rim form in Stage 4.

### 6.2 Implementation

**Auth helper**

- `src/lib/auth/requireAdmin.ts`: Creates server client, calls `getUser()`, calls `supabase.rpc("is_admin")` (no arguments), redirects to `/admin/login` (pages) or throws (actions) if either check fails. Returns `{ supabase, user }`.

**Pages (all inside `(protected)` route group)**

- `/admin/brands`: List + add/rename/delete forms for brands.
- `/admin/colors`: List with inline reorder (sort_order) + add/rename/delete forms for colors.
- `/admin/finishes`: List with inline reorder (sort_order) + add/rename/delete forms for finishes.
- `/admin/tags`: List grouped by kind (build/style) + add/delete forms for tags.

**Shared helpers**

- `src/lib/admin/query.ts`: Query helpers that receive the supabase client from `requireAdmin()` and return rim counts.
- `src/lib/admin/actions.ts`: Generic CRUD actions with case-insensitive duplicate check, name validation (1-60 chars), delete protection when in use, and error code mapping.

**Components**

- Shared `BrandList`/`ColorList`/`FinishList` (reorder only for colors/finishes).
- Separate `TagList` grouped by kind.

**Navigation**

- Dashboard, Brands, Colors, Finishes, Tags links in `/admin/(protected)/layout.tsx`.

### 6.3 Validation rules

- Trim the name, 1 to 60 characters.
- Reject duplicates case-insensitively.
- Map error code `23505` (unique) to "already exists".
- Map error code `23503` (foreign key) to "In use by N rims".
- Delete confirmation dialog before deletion.
- `revalidatePath` after every write.

### 6.4 Acceptance criteria (Stage 3)

1. Signed out, all four pages redirect to `/admin/login`.
2. As the owner: add, rename, and delete an item on each of the four pages, and the list updates.
3. Duplicate names (including different capitalization) are rejected with a clear message.
4. Empty names and names longer than 60 characters are rejected.
5. Tags can be created with kind Build or Style and appear grouped correctly.
6. Reordering via `sort_order` works for colors and finishes.
7. The seeded values from Stage 1 appear and can be edited.
8. Every server action calls `requireAdmin()` before touching the database.
9. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing.
10. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

### 6.5 Out of scope

- No rim CRUD, no image handling, no public pages.
- No schema or RLS changes, no migrations. If something looks wrong, stop and ask.
- No new dependencies.
- No design polish beyond clean, readable Tailwind.

## 7. Sections to be added in later stages

- Image pipeline spec: formats, dimensions, size limits (Stage 5).
- Catalog, search, filter behaviour and acceptance criteria (Stages 6 and 7).
- Measurable non-functional requirements and test plan (Stages 8 and 9).
