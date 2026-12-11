# Stage 4: Rim management (CRUD, no images yet)

Branch: `stage-4-rims` (branch from `main`)
Read first: `AGENTS.md`, `docs/PRD.md` (sections 4.7, 5, 6.3), `docs/SRS.md` (all sections, especially data model, RLS, decisions D1 to D8, Auth, and Master data).
Skills: `vercel-react-best-practices` while building. `code-review-and-quality` and `security-and-hardening` to review before finishing. No design-polish skills; plain, clean Tailwind is enough.

## Goal

The owner can create, list, edit, publish or unpublish, and delete rims from the admin dashboard, including brand, color, finish, specifications, tags, and Roblox Asset ID. Image upload is NOT part of this stage (Stage 5); image columns stay empty.

## Housekeeping first

1. Verify `deleteTag` in `src/lib/admin/actions.ts` counts rows in `rim_tags` for that tag and refuses to delete with "In use by N rims" when the count is above 0, like brands, colors, and finishes. Add it if missing. (Without it, deleting a tag silently detaches it from every rim, because of `on delete cascade`.)
2. Do not touch `proxy.ts` or its location. The owner verifies that separately.

## In scope

1. Navigation: add a "Rims" link to the protected admin layout.
2. Routes (all inside the `(protected)` group; remember that `params` is a Promise in Next 16):
   - `/admin/rims`: list.
   - `/admin/rims/new`: create form.
   - `/admin/rims/[id]/edit`: edit form.
3. List page: table with name, status badge, color, finish, brand, created date; status filter (All, Draft, Published); newest first (`created_at` descending); per-row Edit, Publish or Unpublish, and Delete (with confirmation).
4. Form fields: Wheel Name, slug, Roblox Asset ID, Color, Surface Finish, Brand, Lugs Pattern, Rim Construction, Rim Profile, Build tags, Style tags, Status. Selects for color, finish, brand, lugs, construction, and profile include an "Unknown" (empty) option and store NULL. Tags are checkbox groups split into Build and Style. Master data for the selects comes from the Stage 3 query helpers.
5. Slug rules (SRS decision D1):
   - Generated from the name on create: lowercase, strip diacritics, replace non-alphanumeric runs with `-`, trim hyphens; fall back to `rim` if empty.
   - On collision append `-2`, `-3`, and so on.
   - Not regenerated when the name is edited.
   - The owner can edit the slug manually; it must match `^[a-z0-9]+(-[a-z0-9]+)*$` and be unique (excluding the rim itself).
   - Handle the unique-violation race (`23505`) with a friendly error.
6. Validation (server side, in pure functions):
   - Name: trim, 1 to 80 characters.
   - Asset ID: trim, digits only, 1 to 20 characters.
   - Enum values must be one of the allowed values; color, finish, and brand ids must be valid UUIDs or empty; tag ids must be UUIDs.
   - Status must be `draft` or `published`.
7. Publish rule: a rim can be published only if it has an `image_key` (PRD: image required before publishing). Implement as one function `canPublish(rim)` used by the form, the list toggle, and the server actions. The server always enforces it. Since Stage 4 has no upload, the owner tests publishing by setting `image_key` through SQL (see owner steps).
8. Tags on save: compute the difference against existing `rim_tags` rows and insert or delete only what changed (do not delete everything and re-insert).
9. Delete is permanent, with confirmation (SRS D8). `rim_tags` rows go away via cascade. (Image file cleanup arrives in Stage 5.)
10. Shared pure helpers in `src/lib/rims/` with no Supabase imports: `slug.ts`, `validate.ts`, and `labels.ts` (display labels for enums, for example `4_lugs` shown as "4 Lugs", `deep_dish` as "Deep Dish").
11. Append a short "Rim admin (Stage 4)" section to `docs/SRS.md`.

## Rules

- Every page and every server action calls `requireAdmin()` first and uses the client it returns. Check hidden ids with a UUID test before using them.
- Server actions are exported per operation (create, update, delete, set status); never accept a table name from the client.
- Never use the secret key. No rim data is ever written outside server actions.
- Do not log asset ids, user ids, emails, or tokens.

## Out of scope (do not do)

- No image upload, thumbnails, or storage (Stage 5). Leave `image_key` and `thumb_key` NULL.
- No public pages (Stage 6 and 7).
- No schema, RLS, or migration changes. If something looks wrong, stop and ask.
- No new dependencies (no validation library, no test runner).
- No design polish.

## Acceptance criteria

1. Signed out, all `/admin/rims*` routes redirect to `/admin/login`.
2. Create a rim with only the required fields (name, asset id); everything else Unknown; it saves as Draft with a generated slug.
3. Create a rim with all fields and tags; reopen the edit page and every value is shown correctly.
4. Two rims with the same name get slugs `name` and `name-2`. Editing the name does not change the slug. Manually editing the slug works and rejects duplicates and invalid characters.
5. Asset ID rejects letters and empty values; name rejects empty and over-length values.
6. Publishing a rim without an image is rejected with a clear message (in both the form and the list toggle).
7. After the owner sets `image_key` via SQL, publish and unpublish both work and the list status updates.
8. Changing tags on an existing rim adds and removes exactly the changed tags.
9. Delete asks for confirmation, then removes the rim; the list updates.
10. Deleting a brand, color, or finish used by a rim is refused with "In use by N rims" (now testable). Deleting a tag used by a rim is refused as well.
11. Every server action calls `requireAdmin()` first (the reviewer checks the diff).
12. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing.
13. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff: `requireAdmin()` first in every action, no table name from the client, no `rpc("is_admin", {...})` with arguments, no new dependencies, no files changed under `supabase/`.
2. Test criteria 1 to 10 in the browser (private window for the signed-out check).
3. To test publishing, set a dummy image key in the Supabase SQL editor:
   `update public.rims set image_key = 'test/placeholder.webp' where slug = 'YOUR-SLUG';`
   Undo it afterwards with `set image_key = null`.
4. Merge only if all pass.

## If in doubt

Stop and ask. Do not guess.
