-- enums
create type public.lugs_pattern as enum ('4_lugs', '5_lugs', '6_lugs', 'centerlocks', 'any');
create type public.rim_construction as enum ('monoblock', '2_piece', '3_piece');
create type public.rim_profile as enum ('flat', 'dish', 'deep_dish');
create type public.rim_status as enum ('draft', 'published');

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

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text check (description is null or char_length(description) <= 200),
  cover_key text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create unique index categories_name_lower_idx on public.categories (lower(name));

-- rims
create table public.rims (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  asset_id text not null check (asset_id ~ '^[0-9]+$'),
  image_key text,
  thumb_key text,
  color_id uuid references public.colors (id) on delete restrict,
  finish_id uuid references public.finishes (id) on delete restrict,
  brand_id uuid references public.brands (id) on delete restrict,
  lugs_pattern public.lugs_pattern,
  construction public.rim_construction,
  profile public.rim_profile,
  status public.rim_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  creator_name text
);

create index rims_status_created_idx on public.rims (status, created_at desc);
create index rims_color_idx on public.rims (color_id);
create index rims_finish_idx on public.rims (finish_id);
create index rims_brand_idx on public.rims (brand_id);

-- rim <-> category (many to many)
create table public.rim_categories (
  rim_id uuid not null references public.rims (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete restrict,
  primary key (rim_id, category_id)
);

create index rim_categories_category_idx on public.rim_categories (category_id);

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

-- admin check (create or replace keeps the storage policy dependency valid on rebuild)
create or replace function public.is_admin()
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

-- master tables: public read, admin write
alter table public.brands enable row level security;
create policy "brands_read" on public.brands
  for select using (true);
create policy "brands_admin_write" on public.brands
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.colors enable row level security;
create policy "colors_read" on public.colors
  for select using (true);
create policy "colors_admin_write" on public.colors
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.finishes enable row level security;
create policy "finishes_read" on public.finishes
  for select using (true);
create policy "finishes_admin_write" on public.finishes
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.categories enable row level security;
create policy "categories_read" on public.categories
  for select using (true);
create policy "categories_admin_write" on public.categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- rims: public sees only published; admin sees and writes everything
alter table public.rims enable row level security;
create policy "rims_read" on public.rims
  for select using (status = 'published' or public.is_admin());
create policy "rims_admin_write" on public.rims
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- rim_categories: public sees links of published rims only
alter table public.rim_categories enable row level security;
create policy "rim_categories_read" on public.rim_categories
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.rims r
      where r.id = rim_id and r.status = 'published'
    )
  );
create policy "rim_categories_admin_write" on public.rim_categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
