# Stage 3: Master data management (brands, colors, finishes, tags)

Branch: `stage-3-master-data` (branch from `main`)
Read first: `AGENTS.md`, `docs/PRD.md` (sections 4.8 to 4.10), `docs/SRS.md` (sections 1 to 4 and the Auth section).
Skills: `vercel-react-best-practices` while building. `code-review-and-quality` and `security-and-hardening` to review before finishing. Do not use design-polish skills yet; plain, clean UI is enough for this stage.

## Goal

The owner can add, rename, reorder (where applicable), and delete brands, colors, finishes, and tags from the admin dashboard. These lists feed the rim form in Stage 4.

## Housekeeping first (small, do these before the feature)

1. In `src/app/admin/login/page.tsx`, remove the useless `handleSignIn` try/catch wrapper and use the `signIn` action directly. Behaviour must not change.
2. Remove any leftover debug `console.log` lines in `src/`.

## In scope

1. `requireAdmin()` helper in `src/lib/auth/` that: creates the server client, calls `getUser()`, calls `supabase.rpc("is_admin")` (no arguments), and redirects to `/admin/login` (pages) or throws (actions) if either check fails. It returns the supabase client and user.
2. Every admin page and every server action in this stage calls `requireAdmin()` first. The layout check alone is not enough.
3. Admin navigation in the protected layout: Dashboard, Brands, Colors, Finishes, Tags.
4. Four pages: `/admin/brands`, `/admin/colors`, `/admin/finishes`, `/admin/tags`. Each page has a list, an add form, inline rename (and `sort_order` for colors and finishes), and delete with a confirmation step.
5. Tags page: `kind` (Build or Style) is chosen when adding. The list is grouped by kind.
6. Each list shows how many rims use the item (rim count). Rims do not exist yet, so counts will be 0; the query must still work.
7. Server actions use the signed-in user's Supabase client, so RLS stays in force. Never use the secret key.
8. Validation (server side): trim the name, 1 to 60 characters, not empty. Reject duplicates case-insensitively in the app (the database only enforces exact match). Map error code `23505` (unique) and `23503` (foreign key in use) to friendly messages. Deleting an item that is in use must show "In use by N rims" and must not delete.
9. After each write, refresh the list with `revalidatePath` for that page.
10. Append a short "Master data admin (Stage 3)" section to `docs/SRS.md`.

## Out of scope (do not do)

- No rim CRUD, no image handling, no public pages.
- No schema or RLS changes, no migrations. If something looks wrong, stop and ask.
- No new dependencies.
- No design polish or custom styling beyond clean, readable Tailwind.

## Acceptance criteria

1. Signed out, all four pages redirect to `/admin/login`.
2. As the owner: add, rename, and delete an item on each of the four pages, and the list updates.
3. Duplicate names (including different capitalization) are rejected with a clear message.
4. Empty names and names longer than 60 characters are rejected.
5. Tags can be created with kind Build or Style and appear grouped correctly.
6. Reordering via `sort_order` works for colors and finishes.
7. The seeded values from Stage 1 appear and can be edited.
8. Every server action calls `requireAdmin()` before touching the database (the reviewer checks this in the diff).
9. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing.
10. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff. For every server action, confirm `requireAdmin()` is the first call.
2. Test criteria 1 to 7 in the browser (private window for the signed-out check).
3. Test the "in use" delete protection after Stage 4 creates rims, and note it as a pending check until then.
4. Merge only if all pass.

## If in doubt

Stop and ask. Do not guess.
