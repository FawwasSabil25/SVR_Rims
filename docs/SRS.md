# CDID Rim Showcase: SRS-lite

Status: living document. Sections are added stage by stage. Source of truth for product intent is `docs/PRD.md` (v0.3). If this file and the PRD disagree, stop and ask the owner.

## 1. Decisions

| # | Decision |
| --- | --- |
| I1 | Storage is Supabase Storage for the MVP. Cloudflare R2 is a later migration option (PRD section 11 changes accordingly). All storage calls go through one module, `src/lib/storage/`, so migrating later means rewriting only that module. |
| I2 | Each rim has ONE source image. By default the server fetches it from the Roblox thumbnail of the rim's Asset ID (Stage 5b); the owner can instead upload a file manually as a fallback. The server produces two WebP files: a full preview and a thumbnail. The original is not stored. |
| I3 | Sizes (starting values, adjustable after looking at real results): full preview max 1200 px on the longest side, quality 80. Thumbnail max 400 px on the longest side, quality 75. Never upscale. |
| I4 | Size limit 2 MB, for manual uploads and for images downloaded from Roblox. Allowed input: JPEG, PNG, WebP (checked by magic bytes, not by header or extension). |
| I5 | Bucket `rim-images`, public for reading (the catalog needs no login). Writes only by admins through storage policies that use `public.is_admin()`. The upload runs with the signed-in admin's client, never the secret key. |
| I6 | Object keys: `rims/<rim_id>/<random-uuid>-full.webp` and `rims/<rim_id>/<random-uuid>-thumb.webp`. A new random id per upload avoids stale caches. The database stores the keys in `rims.image_key` and `rims.thumb_key`, never full URLs. |
| D1 | Slug is generated from Wheel Name (lowercase, hyphens). On collision append `-2`, `-3`. Slug does not change when the name is edited. It is never edited by hand: no form shows a slug field. |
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

## 7. Rim admin (Stage 4)

### 7.1 Goal

The owner can add, list, edit, delete rims, and toggle publish/draft status. The rim form includes master data (brand, color, finish), enums (lugs, construction, profile), and tags (build/style). Image upload is deferred to Stage 5; the app enforces `image_key` is not NULL before allowing publish.

### 7.2 Implementation

**Helpers**

- `src/lib/rims/slug.ts`: Generate slugs from name, validate format (`^[a-z0-9]+(-[a-z0-9]+)*$`), resolve collisions with `-2`, `-3`.
- `src/lib/rims/validate.ts`: Server-side validation for name (1-60 chars), asset_id (digits only), optional enums, optional UUIDs.
- `src/lib/rims/labels.ts`: Display labels for enums (`LUGS_LABELS`, `CONSTRUCTION_LABELS`, `PROFILE_LABELS`, `STATUS_LABELS`).
- `src/lib/rims/query.ts`: `getRims`, `getRimById`, `getRimTags`, `getBrands`, `getColors`, `getFinishes`, `getTags`, `getExistingSlugs`.
- `src/lib/rims/actions.ts`: `createRim`, `updateRim`, `deleteRim`, `setRimStatus`. All call `requireAdmin()` first and validate inputs before DB operations.

**Pages**

- `/admin/rims`: List with filters (status, brand, color, finish, tags), status toggle buttons, delete confirmation. Reuses `src/lib/rims/actions.ts` → `setRimStatus`.
- `/admin/rims/new`: Form with `getBrands/colors/finishes/tags` queries and `RimForm` component, action `/admin/rims/create`.
- `/admin/rims/[id]/edit`: Fetch rim + rim tags, split into `build_tags` and `style_tags`, pass to `RimForm`, action `/admin/rims/update`.

**Shared component**

- `src/app/admin/(protected)/rims/RimForm.tsx`: Controlled form with name, asset_id, brand/color/finish selects, enum dropdowns, tag checkboxes grouped by kind, image_key hidden field. Handles initial data for edits.

**Navigation**

- Add `{ name: "Rims", href: "/admin/rims" }` to `navItems` in `/admin/(protected)/layout.tsx`.

### 7.3 Validation rules

- Trim name, 1-60 characters. Reject empty.
- Asset_id: digits only, reject if empty or non-digit.
- Enums: allow NULL, reject unknown values.
- UUIDs (brand_id, color_id, finish_id): allow empty → NULL, reject invalid format.
- Tags: split on comma, filter empty, insert/delete only changed tags via `rim_tags`.
- Slug: generated from name, unique constraint, fallback `-2`, `-3`.
- `revalidatePath("/admin/rims")` after every write.

### 7.4 Acceptance criteria (Stage 4)

1. Signed out, `/admin/rims` and new/edit pages redirect to `/admin/login`.
2. As owner: add a rim, edit it, toggle status between draft/published, delete it. The list updates.
3. Duplicate slug generation with `-2`, `-3` fallback works.
4. Publish requires `image_key` (app-enforced, Stage 4 has no upload).
5. Empty name and invalid asset_id are rejected with clear messages.
6. Enum values are properly displayed and stored as strings.
7. Tags split into build/style checkbox groups and synced correctly.
8. Every server action calls `requireAdmin()` first.
9. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing.
10. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

### 7.5 Out of scope

- No image upload (deferred to Stage 5).
- No rim preview on the public site (Stages 6–7).
- No new dependencies.
- No design polish beyond clean, readable Tailwind.

## 8. Rim admin (Stage 4)

### 8.1 Goal

The owner can add, list, edit, delete rims, and toggle publish/draft status. The rim form includes master data (brand, color, finish), enums (lugs, construction, profile), and tags (build/style). Image upload is deferred to Stage 5; the app enforces `image_key` is not NULL before allowing publish.

### 8.2 Implementation

**Helpers**

- `src/lib/rims/slug.ts`: Generate slugs from name, validate format (`^[a-z0-9]+(-[a-z0-9]+)*$`), resolve collisions with `-2`, `-3`.
- `src/lib/rims/validate.ts`: Server-side validation for name (1-60 chars), asset_id (digits only), optional enums, optional UUIDs.
- `src/lib/rims/labels.ts`: Display labels for enums (`LUGS_LABELS`, `CONSTRUCTION_LABELS`, `PROFILE_LABELS`, `STATUS_LABELS`).
- `src/lib/rims/query.ts`: `getRims`, `getRimById`, `getRimTags`, `getBrands`, `getColors`, `getFinishes`, `getTags`, `getExistingSlugs`.
- `src/lib/rims/actions.ts`: `createRim`, `updateRim`, `deleteRim`, `setRimStatus`. All call `requireAdmin()` first and validate inputs before DB operations.

**Pages**

- `/admin/rims`: List with filters (status, brand, color, finish, tags), status toggle buttons, delete confirmation. Reuses `src/lib/rims/actions.ts` → `setRimStatus`.
- `/admin/rims/new`: Form with `getBrands/colors/finishes/tags` queries and `RimForm` component, action `/admin/rims/create`.
- `/admin/rims/[id]/edit`: Fetch rim + rim tags, split into `build_tags` and `style_tags`, pass to `RimForm`, action `/admin/rims/update`.

**Shared component**

- `src/app/admin/(protected)/rims/RimForm.tsx`: Controlled form with name, asset_id, brand/color/finish selects, enum dropdowns, tag checkboxes grouped by kind, image_key hidden field. Handles initial data for edits.

**Navigation**

- Add `{ name: "Rims", href: "/admin/rims" }` to `navItems` in `/admin/(protected)/layout.tsx`.

### 8.3 Validation rules

- Trim name, 1-60 characters. Reject empty.
- Asset_id: digits only, reject if empty or non-digit.
- Enums: allow NULL, reject unknown values.
- UUIDs (brand_id, color_id, finish_id): allow empty → NULL, reject invalid format.
- Tags: split on comma, filter empty, insert/delete only changed tags via `rim_tags`.
- Slug: generated from name, unique constraint, fallback `-2`, `-3`.
- `revalidatePath("/admin/rims")` after every write.

### 8.4 Acceptance criteria (Stage 4)

1. Signed out, `/admin/rims` and new/edit pages redirect to `/admin/login`.
2. As owner: add a rim, edit it, toggle status between draft/published, delete it. The list updates.
3. Duplicate slug generation with `-2`, `-3` fallback works.
4. Publish requires `image_key` (app-enforced, Stage 4 has no upload).
5. Empty name and invalid asset_id are rejected with clear messages.
6. Enum values are properly displayed and stored as strings.
7. Tags split into build/style checkbox groups and synced correctly.
8. Every server action calls `requireAdmin()` first.
9. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing.
10. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

### 8.5 Out of scope

- No image upload (deferred to Stage 5).
- No rim preview on the public site (Stages 6–7).
- No new dependencies.
- No design polish beyond clean, readable Tailwind.

## 10. Rim image pipeline (Stage 5)

### 10.1 Storage

Supabase Storage bucket `rim-images` (public read). Policies:
- public: `select` only
- admin (via `is_admin()`): `insert`, `delete` only

File size limit: 2 MB. Allowed MIME: `image/webp` only (server converts input images).

### 10.2 Image processing

One source upload → two WebP outputs:

| Output | Max dimension | Quality | Purpose |
| --- | --- | --- | --- |
| full | 1200 px (longest side) | 80 | Preview in edit form |
| thumb | 400 px (longest side) | 75 | Catalog card |

Features: EXIF rotation, `fit: "inside"` with `withoutEnlargement: true`, metadata stripped.

### 10.3 Object keys

```
rims/<rim_id>/<random-uuid>-full.webp
rims/<rim_id>/<random-uuid>-thumb.webp
```

New random id per upload (cache-busting).

### 10.4 Acceptance criteria (Stage 5)

1. Bucket `rim-images` exists and is public after running `0002_storage.sql`.
2. `verify-storage.sql` reports all checks as `ok`.
3. Uploading a real rim photo produces two WebP files and stores both keys in the database.
4. The edit page shows the current thumbnail. Replacing the image stores new files and removes the old ones.
5. Files over 2 MB, non-image files, and corrupted images are rejected with clear messages.
6. A rim with an image can be published and unpublished. A rim without an image cannot be published.
7. Deleting a rim removes its files from the bucket.
8. Photos taken sideways (EXIF rotation) come out correctly oriented.
9. The list page shows thumbnails with `loading="lazy"`.
10. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing, and no Supabase Storage call exists outside `src/lib/storage/`.
11. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Images (Stage 5)

### Storage

- Bucket: `rim-images` (public)
- File size limit: 2 MB
- Allowed MIME: `image/webp` only (server converts all uploads to WebP)

### Image processing

- Source: One image upload (JPEG, PNG, or WebP)
- Output: Two WebP files (full preview + thumbnail)
- Full: Max 1200 px longest side, quality 80
- Thumbnail: Max 400 px longest side, quality 75
- Features: EXIF rotation, `fit: "inside"`, `withoutEnlargement: true`, metadata stripped
- Pixel limit: ~40 million to prevent decompression bombs

### Object key format

`rims/<rim_id>/<random-uuid>-full.webp` and `rims/<rim_id>/<random-uuid>-thumb.webp`

### Database

- `rims.image_key`: Full preview object key (never full URL)
- `rims.thumb_key`: Thumbnail object key (never full URL)

### Admin actions

- `createRim`: Uploads processed images, stores keys, publishes only if image upload succeeds
- `updateRim`: Replaces image (uploads new, deletes old), keeps existing if no new file
- `deleteRim`: Removes row, best-effort file deletion

### RLS policies

- Public: `SELECT` on `storage.objects` for `rim-images` bucket only
- Admin: `INSERT`, `DELETE` only via `public.is_admin()` check

## Public catalog (Stage 6)

### Routes
- `/` renders the public catalog. `/rims/[slug]` renders the same catalog with that rim highlighted and scrolled into view. There is no separate detail page. An unknown or draft slug calls `notFound()` (S7).
- Both routes render `CatalogPage` (server component) and use `export const revalidate = 60`. `/` also exports `metadata` (title, description). Full SEO is Stage 8.

### Data
- `src/lib/supabase/public.ts`: `createPublicClient()` uses `createClient` from `@supabase/supabase-js` with the publishable key only, no cookies, no session persistence. It is used on the server. The secret key is never used.
- `src/lib/catalog/query.ts`: `getPublishedRims()` selects explicit columns (id, slug, name, asset_id, thumb_key, lugs_pattern, construction, profile, created_at) with brand, color, finish, and tags (via `rim_tags`) joined. It filters `status = 'published'`, excludes rims without `thumb_key`, and orders by `created_at` descending (S4). It returns a flat `PublishedRim` shape with `buildTags` and `styleTags`. The thumbnail URL is built on the server with `getPublicUrl(thumb_key)` from `src/lib/storage`. RLS is the real guard for published-only access.
- Admin writes call `revalidatePath("/")` and `revalidatePath("/rims", "layout")` after success, in `src/lib/rims/actions.ts` and `src/lib/admin/actions.ts`.

### Search and filters (client side, S3)
- `src/lib/catalog/filter.ts` holds pure functions: `matchesSearch`, `matchesFilters`, `buildFilterOptions`.
- Search is case-insensitive and partial over name and brand. Every word must match, each in the name or the brand (S2).
- Filters: several values inside one group are OR, different groups are AND (S1). Options come only from published rims, and unknown values are never offered (S5). Groups: Brand, Color, Surface Finish, Lugs Pattern, Rim Construction, Rim Profile, Build tags, Style tags.
- State lives in React only, not in the URL (S8, out of scope). "Clear all" resets search and filters.

### UI
- `Catalog.tsx` (client): search, filter chips (`aria-pressed`), result count, Clear all, card grid, two empty states (no rims published; no match, with Clear all). On screens under 768 px the filters collapse into a toggle panel.
- `RimCard.tsx` (client): square thumbnail (first four cards eager, the rest lazy, `alt` is the rim name), name, brand, spec line, tag chips, Copy Asset ID button. The Asset ID is never printed as card text (S6).
- Copy: `navigator.clipboard.writeText`. Success shows "Copied" for about 2 seconds, announced through an `aria-live="polite"` region. On failure a short message and a read-only, preselected input holding the ID appear.
- Enum values are shown through `RIM_SPEC_LABELS` in `RimCard.tsx`. Duplicates `src/lib/rims/labels.ts`; to be unified later.
- `Footer.tsx`: "Unofficial fan site. Not affiliated with Roblox or Car Driving Indonesia." on every public page.
- Visual direction: `docs/design-direction.md`. UI patterns: `docs/design-references.md`.

### Out of scope (Stage 6)
Pagination, sorting, URL-synced filters, a separate detail page, per-rim metadata, sitemap, robots, structured data, analytics.

## Creator snapshot (Stage 7g)

Stage 7g extends Stage 5b: store only `rims.creator_name` from Roblox metadata on creation, Asset ID change or explicit refetch. Lookup failure blocks these saves. Ordinary edits preserve the snapshot. Catalog cards omit missing names.

## Roblox import (Stage 5b)

### Goal

The owner enters a Roblox Asset ID in the rim form and the server fetches the thumbnail and stores it through the existing image pipeline. The catalog never loads images from Roblox. Manual upload stays as a fallback.

### Source

- Endpoint: `GET https://thumbnails.roblox.com/v1/assets?assetIds=<id>&size=700x700&format=Png&isCircular=false`. Works without cookie or key (verified by the owner on 2026-12-14). Stability is not guaranteed by Roblox, which is why the result is always copied to our own storage.
- Response: `data[0]` with `targetId`, `state`, `imageUrl`, `version`.
- `state` values seen: `Completed` and `Blocked`. The full list is unknown. Only `Completed` continues; every other value, including unknown ones, stops the import with a message. A `Blocked` thumbnail still returns a downloadable placeholder, which must never be stored.
- `imageUrl` hosts seen: `tr.rbxcdn.com` and `t6.rbxcdn.com`.

### Rules

- The client sends only the Asset ID (digits, 1 to 20 characters). The server builds the Roblox URL. No client-supplied URL is accepted or followed.
- Download guards: https only; exact host allowlist (never `endsWith` or `includes`); redirects not followed; 10 second timeout; HTTP 200 only; stream with a 2 MB cap; magic bytes must be PNG, JPEG, or WebP; then the existing sharp pixel limit.
- The preview action returns only `{ state, previewUrl }` for the admin form. On save the server fetches again by Asset ID and ignores the preview URL.
- If the owner picked a manual file, the file wins.
- On failure during create, nothing is written. On failure during update, the existing image stays. New files are uploaded before old ones are deleted.
- Expected create and update errors are returned to the form, not thrown.
- No schema change. No API key. The Roblox code lives in `src/lib/roblox/`, imports nothing from Supabase or `src/lib/auth`, and is never imported by public pages.

### Not included

- Fetching the asset name or other metadata (needs an API key and is untested).
- User submissions, `owner_id`, moderation, bulk or automatic refresh, sync timestamps.

## Quick add (Stage 5d)

### Behaviour

- The rim form (create and edit) has a small "+ Add" control next to Brand, Color, Surface Finish, Build Tags, and Style Tags. Saving adds the master-data item without leaving the page, appends it to the matching list, and selects it (the select value, or the new tag's checkbox).
- Nothing else typed in the rim form changes: name, Asset ID, other selects, checked tags, the chosen file, and the Roblox preview all stay as they are. The rim is not saved by a quick add.
- No nested form. The control renders no `<form>` element and every button is `type="button"`. `Enter` in the add input adds the item (the event is prevented before the browser can submit the rim form); `Escape` closes the input.

### Rules

- `src/lib/admin/actions.ts` gains `quickAddBrand`, `quickAddColor`, `quickAddFinish`, and `quickAddTag`. Each calls `requireAdmin()` first, outside the `try`, then reuses the existing Stage 3 create action, so trim, 1 to 60 characters, and the case-insensitive duplicate check are not duplicated.
- Errors are returned as values (`{ ok: false, error }`), never thrown, and are shown next to the control. Success returns the new row as `{ ok: true, item: { id, name } }`.
- The new row is loaded with an exact `eq("name", …)` match (plus `kind` for tags), never a pattern, so a name containing `%` or `_` cannot select a different row.
- A new tag takes its kind from the group it was added in. `createTag` now inserts `kind`; without it the insert violated the `not null` column.
- New colors and finishes are inserted with `sort_order` one above the current maximum, so they go last.
- The Stage 3 create actions keep returning nothing, so the master-data pages are unchanged. Rename and delete stay there; quick add only creates.
- No schema change, no new dependency, no design polish.

### Slug

- Neither form shows a slug field. The create form has none, and the edit form carries the existing slug in a hidden input.
- `createRim` ignores any posted slug and always calls `generateSlug(name, existingSlugs)`, so the slug always comes from the Wheel Name and collisions get `-2`, `-3`.
- `updateRim` still validates and saves the posted slug, which is now always the rim's current slug, so a rename never changes the URL.

### Tag submission fix

- `createRim` and `updateRim` now read `build_tags` and `style_tags` with `formData.getAll`, not `get`. The form renders one checkbox per tag, so `get` kept only the first selected tag. Every id is still validated as a UUID, and the existing `rim_tags` insert/remove diff is unchanged.

