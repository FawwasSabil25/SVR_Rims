# Supabase Setup Guide

Apply these SQL files in the [Supabase SQL Editor](https://app.supabase.com/project/_/sql). This is a fresh rebuild, so no old row data is kept.

## 1. Drop the old public objects (only for an existing project)

Run this script once before `0001_init.sql`. It drops only the old `public` tables, policies, indexes, trigger, function `set_updated_at()`, and enums. It does not use `DROP SCHEMA`, does not touch `auth.*` or `storage.*`, and does not touch extensions.

`public.is_admin()` is intentionally not dropped: the `storage.objects` policies from `0002_storage.sql` depend on it. `0001_init.sql` recreates it in place with `create or replace`, so the storage policies stay attached.

```sql
-- Old public RLS policies
drop policy if exists "rim_tags_admin_write" on public.rim_tags;
drop policy if exists "rim_tags_read" on public.rim_tags;
drop policy if exists "rims_admin_write" on public.rims;
drop policy if exists "rims_read" on public.rims;
drop policy if exists "tags_admin_write" on public.tags;
drop policy if exists "tags_read" on public.tags;
drop policy if exists "finishes_admin_write" on public.finishes;
drop policy if exists "finishes_read" on public.finishes;
drop policy if exists "colors_admin_write" on public.colors;
drop policy if exists "colors_read" on public.colors;
drop policy if exists "brands_admin_write" on public.brands;
drop policy if exists "brands_read" on public.brands;

-- Old public trigger
drop trigger if exists rims_set_updated_at on public.rims;

-- Old public indexes
drop index if exists public.rim_tags_tag_idx;
drop index if exists public.rims_brand_idx;
drop index if exists public.rims_finish_idx;
drop index if exists public.rims_color_idx;
drop index if exists public.rims_status_created_idx;

-- Old public tables (child tables first)
drop table if exists public.rim_tags;
drop table if exists public.rims;
drop table if exists public.tags;
drop table if exists public.finishes;
drop table if exists public.colors;
drop table if exists public.brands;
drop table if exists public.admins;

-- Old public functions (public.is_admin() is kept; see note above)
drop function if exists public.set_updated_at();

-- Old public enums
drop type if exists public.tag_kind;
drop type if exists public.rim_status;
drop type if exists public.rim_profile;
drop type if exists public.rim_construction;
drop type if exists public.lugs_pattern;
```

## 1b. Reset the NEW schema (development only)

Warning: this script deletes all data in the new tables. Use it only in development, or to clean up after a failed rebuild before re-running `0001_init.sql` and `seed.sql`. It drops the new `public` objects only: policies, indexes, `rim_categories`, `rims`, `categories`, `finishes`, `colors`, `brands`, `admins`, `set_updated_at()`, and the four enums. It keeps `public.is_admin()` (the `storage.objects` policies depend on it) and never touches `auth.*` or `storage.*`.

```sql
-- New public RLS policies
drop policy if exists "rim_categories_admin_write" on public.rim_categories;
drop policy if exists "rim_categories_read" on public.rim_categories;
drop policy if exists "rims_admin_write" on public.rims;
drop policy if exists "rims_read" on public.rims;
drop policy if exists "categories_admin_write" on public.categories;
drop policy if exists "categories_read" on public.categories;
drop policy if exists "finishes_admin_write" on public.finishes;
drop policy if exists "finishes_read" on public.finishes;
drop policy if exists "colors_admin_write" on public.colors;
drop policy if exists "colors_read" on public.colors;
drop policy if exists "brands_admin_write" on public.brands;
drop policy if exists "brands_read" on public.brands;

-- New public trigger
drop trigger if exists rims_set_updated_at on public.rims;

-- New public indexes
drop index if exists public.rim_categories_category_idx;
drop index if exists public.categories_name_lower_idx;
drop index if exists public.rims_brand_idx;
drop index if exists public.rims_finish_idx;
drop index if exists public.rims_color_idx;
drop index if exists public.rims_status_created_idx;

-- New public tables (child tables first)
drop table if exists public.rim_categories;
drop table if exists public.rims;
drop table if exists public.categories;
drop table if exists public.finishes;
drop table if exists public.colors;
drop table if exists public.brands;
drop table if exists public.admins;

-- New public functions (public.is_admin() is kept; see note above)
drop function if exists public.set_updated_at();

-- New public enums
drop type if exists public.lugs_pattern;
drop type if exists public.rim_construction;
drop type if exists public.rim_profile;
drop type if exists public.rim_status;
```

## 2. Apply the files in this order

1. `migrations/0001_init.sql` - creates the final schema:
   - Enums: `lugs_pattern`, `rim_construction`, `rim_profile`, `rim_status`
   - Tables: `admins`, `brands`, `colors`, `finishes`, `categories`, `rims`, `rim_categories`
   - Indexes, the `rims` updated_at trigger, `public.is_admin()`, and all RLS policies
2. `seed.sql` - inserts the initial brands, colors, finishes, and 10 categories with `on conflict do nothing` (safe to re-run; it does not overwrite an edited category description).
3. `verify.sql` - runs the verification checks, each in its own transaction with rollback. Run it right after `seed.sql` and before adding real data. Every check should print `PASS` (count checks assert at least the seeded minimum; the exact counts right after seed are in the comments).
4. `migrations/0002_storage.sql` - ensures the public `rim-images` bucket and its storage policies exist. It is idempotent and does not delete files. Run it if the bucket or policies are missing; if they already exist, check them in the dashboard as described below. `verify-storage.sql` can be run afterwards.
5. `migrations/0003_add_any_lugs_pattern.sql` - adds the `any` value to the `lugs_pattern` enum. Safe to re-run (`if not exists`). Run it in its own SQL Editor statement.

After applying the files, check the [Table Editor](https://app.supabase.com/project/_/editor): every table must show RLS enabled (`admins`, `brands`, `colors`, `finishes`, `categories`, `rims`, `rim_categories`).

## 3. Storage bucket step

In the Supabase dashboard, open Storage and check that the `rim-images` bucket exists and is public, with the three policies `rim_images_public_read`, `rim_images_admin_insert`, and `rim_images_admin_delete` still present on `storage.objects`. If any are missing, run `migrations/0002_storage.sql` in the SQL Editor.

Then empty the `rim-images` bucket in the dashboard: the old files are orphans after the fresh rebuild.

## 4. Re-insert the admin row

After the rebuild, insert the owner's existing Supabase Auth user into `public.admins` again. Replace the email placeholder with the owner's account email (do not guess it):

```sql
insert into public.admins (user_id)
select id
from auth.users
where email = '<owner-email-placeholder>'
on conflict (user_id) do nothing;
```

Check the result:

```sql
select user_id, created_at from public.admins;
```
