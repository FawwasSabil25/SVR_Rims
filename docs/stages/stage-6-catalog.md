# Stage 6: Public catalog

Branch: `stage-6-catalog` (branch from `main`)
Read first: `AGENTS.md`, `docs/HANDOFF.md`, `docs/PRD.md` (sections 4.1 to 4.5, 6, 7, 9), `docs/SRS.md`, `docs/design-direction.md`, `docs/design-references.md`.
Prerequisite: `docs/design-direction.md` and `docs/design-references.md` must exist. If either is missing, STOP and tell the owner; do not invent a visual style.
Skills: `design-taste-frontend` and `antislop` while building the UI, `vercel-react-best-practices` for the server/client split. Review with `web-design-guidelines`, `security-and-hardSkills (load per task, not all at once):
- Always, when touching UI: `antislop` (core) plus the parts that apply: `antislop-ui`, `antislop-layoutmobile`, `antislop-human`; `antislop-copywriting` for footer, empty states, and button text.
- UI execution: `design-taste-frontend`. PRIORITY RULE: `docs/design-direction.md` always wins. Do not use the skill's direction library or pick a different visual concept; use it only for execution quality and its screenshot check loop. Motion stays limited to subtle hover and focus (see Out of scope), even if a skill suggests more.
- Data and server/client split: `vercel-react-best-practices`, `security-and-hardening`.
- `filter.ts`: `test-driven-development` ONLY if a test runner already exists in package.json. Do not install one; report if missing.
- Review before finishing: `code-review-and-quality`, `security-and-hardening`, `web-design-guidelines`.
- Optional: `browser-testing-with-devtools` for criteria 8, 9, 11, only if the chrome-devtools MCP is configured.
- `debugging-and-error-recovery` only when something breaks.
- Do NOT use: `ui-ux-pro-max`, `impeccable`, `reverse-engineer-anything` (conflicts with PRD 6.4), `performance-optimization` and `code-simplification` (risk of rewrites; performance audit is Stage 8), `shipping-and-launch` (Stage 9).ening`, and `code-review-and-quality`. Do not use `ui-ux-pro-max` or `impeccable` in this stage.

## Goal

Visitors, with no login, can open the site and browse published rims in a card grid, search by name or brand, filter by specification, and copy a rim's Roblox Asset ID with one button. A rim's slug URL opens the same catalog with that rim highlighted.

## Decisions for this stage

| # | Decision |
| --- | --- |
| S1 | Filter logic: choose several values within one group (OR); different groups combine (AND). A "Clear all" button resets everything. |
| S2 | Search: case-insensitive partial match on Wheel Name and Brand. Several words must all match (AND), each in the name or the brand. |
| S3 | Search and filtering happen in the browser over the full list loaded from the server (the collection is small). No extra requests, no pagination. If the collection passes about 50 rims, pagination or "load more" is revisited in a later stage. |
| S4 | Default order: newest first (`created_at` descending). No sorting controls. |
| S5 | Filter options are derived from the published rims (only values that exist are offered). Unknown values are never shown as options or on cards. |
| S6 | The Asset ID is public data and is included in the data sent to the page. The card never prints it as normal text. |
| S7 | `/rims/[slug]` renders the same catalog with that rim highlighted and scrolled into view. A slug that does not exist or belongs to a draft returns the standard not-found page. |
| S8 | Filter and search state is NOT stored in the URL (out of scope). |

## In scope

1. Public Supabase client in `src/lib/supabase/public.ts`: `createClient` from `@supabase/supabase-js` with the publishable key only, no cookies, no session. Row Level Security guarantees that only published rims are returned. Never use the secret key.
2. `src/lib/catalog/query.ts`: `getPublishedRims()` selecting only the needed columns (no `select *`) with brand, color, finish, and tags joined, returning a flat shape: id, slug, name, assetId, thumbUrl, brand, color, finish, lugs, construction, profile, buildTags, styleTags, createdAt. The thumbnail URL is built on the server with `getPublicUrl(thumb_key)`. Ordered per S4. Exclude any rim without a thumbnail key from the public list (it cannot be published without an image anyway).
3. `src/lib/catalog/filter.ts`: pure functions (no React, no Supabase imports): `matchesSearch(rim, query)`, `matchesFilters(rim, selected)`, `buildFilterOptions(rims)`. Implement S1, S2, S5.
4. Pages:
   - `/` (replace the default Next.js page) and `/rims/[slug]` (params is a Promise in Next 16; unknown or draft slug leads to `notFound()`), both rendering one shared catalog page component. Server-rendered with `export const revalidate = 60`.
   - Add `revalidatePath("/")` (and `revalidatePath("/rims", "layout")` if needed so the slug pages refresh too) to the existing rim and master-data server actions after successful writes, so the catalog updates right after an admin change. This is the only change allowed in existing action files.
5. Catalog client component: search box, filter groups (Brand, Color, Surface Finish, Lugs Pattern, Rim Construction, Rim Profile, Build tags, Style tags), result count, Clear all, card grid, empty states (no published rims at all; no results for the current search or filters, with a Clear all button). Responsive: usable at 360 px width and up. On small screens the filters collapse into a toggleable panel.
6. Rim card: thumbnail image, Wheel Name, Brand (if known), Color, Finish, Lugs Pattern, Construction, Profile (each only if known), tags (if any), and the Copy Asset ID button. Visual hierarchy, spacing, color, and type come from `docs/design-direction.md`. Pattern ideas come from `docs/design-references.md`; nothing is copied from the reference site (PRD 6.4).
7. Images: plain `<img>` with explicit width and height or an aspect-ratio box (no layout shift), meaningful `alt` (the rim name), `loading="lazy"` except the first four cards (eager). Never load the full-size image on the catalog.
8. Copy Asset ID button (client component):
   - Calls `navigator.clipboard.writeText(assetId)`.
   - Success: the button shows "Copied" for about 2 seconds, announced to screen readers through an `aria-live="polite"` region.
   - Failure (clipboard blocked or unavailable, for example on plain http over a local network): show a short message and a read-only input holding the ID, preselected, so the user can copy it by hand. Never fail silently.
9. Footer on every public page: "Unofficial fan site. Not affiliated with Roblox or Car Driving Indonesia." (PRD section 9).
10. Basic metadata for `/` (title and description). Full SEO is Stage 8.
11. Append a short "Public catalog (Stage 6)" section to `docs/SRS.md`.

## Rules

- Public pages never import admin code, `requireAdmin`, or anything from `src/lib/auth`.
- Only the publishable key is used on public pages; no cookies are read on them.
- Keep the change minimal: no extra abstractions, files, or features beyond this list.
- Edit existing files minimally; never rewrite a file from scratch.

## Out of scope (do not do)

- Pagination, sorting controls, URL-synced filters, a separate detail page, favorites, analytics, sitemap, robots, structured data (Stage 8).
- New dependencies, database or RLS changes, changes to the admin UI.
- Dark mode toggle, animations beyond subtle hover and focus states.

## Acceptance criteria

1. Signed out in a private window, `/` shows only Published rims, newest first. Draft rims never appear.
2. Unpublishing a rim in the admin removes it from `/` within a minute, and immediately after the change because of `revalidatePath`.
3. Cards show the thumbnail, name, brand, and known specs and tags. Unknown values are not shown.
4. Search finds by partial name and by brand, ignoring case; a two-word query requires both words.
5. Filters work per S1: two colors widen the result, a color plus a finish narrows it. Clear all resets. The result count updates.
6. Copy Asset ID puts the right ID on the clipboard (paste it somewhere to check), shows "Copied", and never displays the ID as card text. When the clipboard is blocked, the fallback message and selectable ID appear.
7. `/rims/<slug>` of a published rim shows the catalog with that card highlighted and visible; `/rims/<unknown-or-draft-slug>` shows the not-found page.
8. Usable at 360 px width: no horizontal scroll, readable cards, filters reachable.
9. Keyboard only: search, filters, copy buttons, and Clear all are reachable and operable with visible focus.
10. The footer disclaimer is present. The page title is set.
11. Network tab on `/`: thumbnails only, no full-size images, and the first row loads immediately while the rest lazy-load.
12. No admin code or secret key is reachable from public pages: `grep -r "SUPABASE_SECRET_KEY" src` returns nothing, and no file under `src/app` outside `admin` imports from `src/lib/auth`.
13. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff. Check that the public query selects only the needed columns, that no public page imports from `src/lib/auth`, and that `git status` shows only the files in the plan.
2. Test criteria 1 to 11 in a private window and on your phone (open the site over your local network; the copy fallback will be used there because plain http blocks the clipboard).
3. Run `git diff --stat` to confirm only the intended files changed, then merge.

## If in doubt

Stop and ask. Do not guess.
