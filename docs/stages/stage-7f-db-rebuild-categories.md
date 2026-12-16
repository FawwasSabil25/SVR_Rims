# Stage 7f: Fresh database rebuild with categories

Branch: `stage-7f-db-rebuild` (branch from `main`)
Read first: `AGENTS.md`, `docs/SRS.md` (sections 2 to 4 and every section that mentions tags), `docs/stages/stage-1-database.md`, `docs/stages/stage-4-rims.md`, `docs/stages/stage-5-images.md` (or the Stage 5 spec), `docs/stages/stage-6-catalog.md`, `supabase/migrations/*`, `supabase/seed.sql`, `supabase/verify.sql`, `supabase/README.md`.
Priority if documents disagree: this spec, then the SRS.

## Goal

Rebuild the database from scratch (no old data is kept) with a cleaner schema: tags become categories (one flat, curated list), the build or style group is removed, categories get a description, a cover reserved for later, and a sort order. Brands, colors, and finishes get a much richer seed. The app code is renamed to match. Nothing else changes in behavior.

## Decisions

| # | Decision |
| --- | --- |
| D1 | Fresh rebuild, no `0002`. Rewrite `supabase/migrations/0001_init.sql`, `supabase/seed.sql`, `supabase/verify.sql`, and `supabase/README.md` to the final schema. Everything not listed below stays functionally identical to today: rims and their columns and constraints, brands, colors, finishes, `admins`, the enums for lugs pattern, construction, profile, and status, the slug and asset id checks, the trigger, `is_admin()`, the RLS policy shapes, and the storage bucket policies (wherever they are defined today). |
| D2 | `tags` becomes `categories` and the join table is renamed to match (`rim_categories` or the same pattern the current name follows). The group column and its enum (build or style) are removed. New table columns: `id`, `name` (unique, same case rules as tags had), `slug` (unique, same rules), `description` (text, nullable, max 200 characters by check constraint), `cover_key` (text, nullable; reserved for a later cover upload, unused in this stage), `sort_order` (integer, not null, default 0), `created_at`. RLS like the other master tables: public read, admin-only write. A category used by a rim cannot be deleted (same foreign key behavior as tags today). A rim can have several categories (many to many, as tags had). The join table starts empty; the owner assigns categories per rim in the rim form. |
| D3 | Brands, colors, and finishes keep their structure. Only the seed data grows (lists below). Brand display names such as "Volk Racing (Rays)" are intentional so a search for "volk" or "rays" finds them (search is substring based). |
| D4 | All seed inserts are idempotent (`on conflict do nothing`), so re-running the seed never overwrites a description the owner edited in admin. Categories get `sort_order` in the order listed below and the descriptions listed below (Kalcer is seeded with a null description; the owner writes it in admin). |
| D5 | Code rename: every query, type, form, admin route and page, label, and comment that says tag or tags now says category or categories. The admin route `/admin/tags` becomes `/admin/categories` and the admin nav (including the tidied menu grouping) is updated. The public Filters group is labeled "Categories". The one-way handoff on `/catalog` also accepts `?category=<slug>` next to `?q`, `?color`, and `?finish` (read once on load from window.location.search, applied to the existing filter state, then the URL is cleaned; unknown values are ignored; `/catalog` stays statically generated). |
| D6 | Admin: the category form has name, description (optional, max 200 characters, with a counter), and sort order (number). The slug is generated from the name the way it already is for other master data. The inline "add new category" control in the rim form keeps working and shows no group field. Deletion is blocked while a rim uses the category (existing pattern and message style). Guidance shown in the rim form near the categories field: "Pick 1 to 3 categories this rim is best known for, not everything it could be used for." |
| D7 | No new public page in this stage. The categories page is Stage 7g. |
| D8 | The agent does not edit `docs/`. It prints a patch (text) for the SRS and PRD sections that mention tags, for the owner to apply. |
| D9 | The new SQL must not be applied until the code rename is ready, because local development reads the same Supabase project. Task 1 only produces the SQL files for review; the owner applies them after Task 2 (see owner steps). |

## Seed data (the owner edits these lists BEFORE the agent runs)

Brands (display names):
Volk Racing (Rays), Gram Lights (Rays), Advan Racing (Yokohama), Work Wheels, Enkei, SSR, Weds Sport, Kranze (Weds), Hayashi Racing, 5Zigen, Rota, Titan 7, BBS, OZ Racing, Speedline, Rial, Borbet, Ronal, Hartge, Alpina, Brabus, Vorsteiner, Vossen, HRE, Rotiform, Forgeline, ADV.1, Niche, Lexani, American Racing, Cragar, Weld Racing, Mickey Thompson, Torq Thrust, SVR (Original), Custom, Unknown, Toyota, Honda, Nissan, Mitsubishi, Subaru, Mazda, Suzuki, Daihatsu, BMW, Mercedes-Benz, Audi, Volkswagen, Porsche.

Colors:
Silver, Gunmetal, Grey, Black, White, Bronze, Gold, Champagne, Copper, Blue, Red, Orange, Yellow, Green, Purple, Pink, Other.

Finishes:
Chrome, Polished, Machined, Brushed, Satin, Matte, Glossy, Metallic, Anodized, Black Chrome, Other.

Categories (sort order as listed), with descriptions (max 200 characters each):

| Sort | Name | Description |
| --- | --- | --- |
| 1 | Motorsport | Built for grip racing and circuit use: light, strong, and track-inspired. |
| 2 | Drift | Wheels seen on drift builds: strong, wide, and made for sideways driving. |
| 3 | Drag | Drag racing wheels: narrow fronts and wide rears made for straight-line launches. |
| 4 | Offroad | Rugged wheels for rally, gravel, and offroad builds. |
| 5 | Street | Everyday wheels for road use with clean looks that suit daily drivers. |
| 6 | OEM | Factory-style wheels that look like they came with the car. |
| 7 | Retro | Old-school and classic wheel designs from past decades. |
| 8 | Stance | Wide, deep-dish wheels for a low and aggressive fitment. |
| 9 | VIP | Large-lip, luxury-style wheels from the Japanese VIP scene. |
| 10 | Kalcer | (null; the owner writes it in admin) |

The fixed lists (lugs pattern, rim construction, rim profile, status) are enums and do not change.

## Tasks (one per session, commit after each working step)

1. SQL only: rewrite the four `supabase/` files to the final schema and seed. No app code. Print the new RLS policies and the verify checks for the owner to review.
2. Code rename and category admin: queries, types, public filters and handoff (`?category`), admin pages and forms, nav, labels. Typecheck, lint, and build must pass against the new types.
3. Final review (report only): greps, security checks, key flows, patch text for the docs.

## Rules

- Never use the secret key in app code. Public pages never import admin code, `requireAdmin`, `src/lib/auth`, or `src/lib/roblox`. Every server action calls `requireAdmin()` first. RLS enabled on every table.
- Do not change rims, images, or Roblox import behavior. Do not change server action behavior other than the rename and the new category fields.
- No new dependencies. Minimal diff in code; the SQL files are rewritten.
- If something in the current schema is unclear or the spec disagrees with it, stop and ask.

## Out of scope

The categories page (7g), cover upload, error-handling changes, translation, hosting, any new public feature.

## Acceptance criteria

1. The four `supabase/` files create exactly the final schema: no `tags` table, no group enum, a `categories` table with the columns in D2, all tables with RLS enabled.
2. `seed.sql` runs twice without errors or duplicates and produces the listed brands, colors, finishes, and 10 categories with their descriptions (Kalcer null); re-running it does not overwrite an edited description.
3. `verify.sql` covers the old checks (adapted) plus: anon cannot insert or update a category, a category used by a rim cannot be deleted, description longer than 200 characters is rejected, and the expected results are commented.
4. After the rename, `grep -rniE "\btags?\b" src` returns only intentional leftovers (listed with reasons).
5. The admin can create, edit, and delete categories, set description and sort order, and use the inline add in the rim form; deleting a used category is blocked.
6. `/catalog` Filters shows one "Categories" group derived from published rims; `/catalog?category=<slug>` lands with that category selected and the URL cleaned; `/catalog` is still static in the build route table.
7. Rim create, edit, publish, unpublish, and delete, and the Roblox fetch, behave as before; a rim can be saved with several categories.
8. `grep -r "SUPABASE_SECRET_KEY" src` is empty; `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes Task 2

1. Export the current tables (CSV) and note your rims' Asset IDs.
2. Review the SQL, especially the RLS policies.
3. In the Supabase SQL Editor: drop the old `public` objects (tables, enums, functions, policies, trigger), then run `0001_init.sql`, `seed.sql`, and `verify.sql`; check every expected result.
4. Insert your admin row again with the same query you used in Stage 2.
5. Empty the `rim-images` bucket in the dashboard (old files are orphans), and check the bucket policies still exist.
6. Log in, add a test rim with Fetch from Roblox, assign 1 to 3 categories, publish it, and check `/catalog`; then enter the real collection.
7. Write the Kalcer description in admin.
8. Merge.
