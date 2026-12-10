# Stage 1: Database schema, RLS, and seed

Branch: `stage-1-database`
Read first: `AGENTS.md`, `docs/PRD.md`, `docs/SRS.md` (sections 1 to 4).

## Goal

Produce the database definition for the project as SQL files in the repo, so the owner can apply them to Supabase and verify security.

## In scope

- `supabase/migrations/0001_init.sql`: enums, tables, indexes, trigger, `is_admin()`, and all RLS policies, exactly as in `docs/SRS.md` sections 2 and 3. RLS must cover all four master tables (brands, colors, finishes, tags), not only brands.
- `supabase/seed.sql`: master data from `docs/SRS.md` section 4, idempotent (`on conflict do nothing`).
- `supabase/verify.sql`: the verification queries below, ready to paste into the Supabase SQL editor.
- A short `supabase/README.md`: how to apply the three files in order via the Supabase SQL editor.

## Out of scope (do not do)

- No application code, no pages, no Supabase client setup, no auth (Stage 2).
- No new npm dependencies. Do not install the Supabase CLI.
- No changes to the schema beyond the SRS. If something looks wrong or missing, stop and ask.
- Do not touch `.env*` files.

## Acceptance criteria

1. `0001_init.sql` creates every object in SRS sections 2 and 3 and nothing else.
2. Every table has `enable row level security`. No table is left without RLS.
3. `seed.sql` can be run twice without errors or duplicates.
4. `verify.sql` covers the checks below, each with a comment stating the expected result.
5. `npm run lint`, `npm run typecheck`, and `npm run build` still pass.

## Verification checks (put these in `verify.sql`)

Run inside a transaction and roll back, for example `begin; set local role anon; ...; rollback;`.

| Check | Role | Expected |
| --- | --- | --- |
| Select from `rims` when only draft rims exist | anon | 0 rows |
| Insert into `brands` | anon | error: violates row-level security policy |
| Insert into `rims` | authenticated (not in `admins`) | error: violates row-level security policy |
| Select from `colors` | anon | rows returned (public read) |
| Select from `admins` | anon | 0 rows |
| Insert a rim with `asset_id = 'abc'` | postgres | error: check constraint |
| Insert a rim with slug `Bad Slug` | postgres | error: check constraint |
| Delete a color referenced by a rim | postgres | error: foreign key violation |

## Owner steps after the agent finishes

1. Review the SQL, especially the RLS policies (the agent often gets these wrong without visible errors).
2. Supabase dashboard, SQL Editor: run `0001_init.sql`, then `seed.sql`, then `verify.sql`.
3. Check the Table Editor: all tables show RLS enabled.
4. Merge the branch only if everything matches the expected results.

The owner's admin row is added after Stage 2 creates the owner's user (insert the user id into `public.admins` via the SQL editor).

## If in doubt

Stop and ask. Do not guess.
