# Stage 7h: Categories page

Branch: `stage-7h-categories-page` (branch from `main`) Read first: `AGENTS.md`, `docs/design-direction.md`, `docs/stages/stage-7a-catalog-layout.md`, `docs/stages/stage-7b-homepage.md`, `docs/stages/stage-7c-theme.md`, `docs/stages/stage-7f-db-rebuild-categories.md`, the current public nav, footer, and catalog components.
Priority if documents disagree: this spec, then `docs/design-direction.md`.
Skills: `design-taste-frontend` (execution and screenshot loop only), `antislop` family (`antislop-ui`, `antislop-layoutmobile`, `antislop-human`, `antislop-copywriting` for visible text), `vercel-react-best-practices`. Review with `web-design-guidelines`, `security-and-hardening`, `code-review-and-quality`. Do NOT use `ui-ux-pro-max`, `impeccable`, `reverse-engineer-anything`, `performance-optimization`, `code-simplification`.

## Goal

A public page `/categories` shows every category that has published rims in a bento grid. Each card links to `/catalog?category=<slug>`. Photos are placeholders now; the owner adds car photos later. English only (7e was rolled back).

## Decisions

| # | Decision |
| --- | --- |
| C1 | Route `/categories`, static with `export const revalidate = 60`. Add `revalidatePath("/categories")` next to the existing `revalidatePath("/")` and `revalidatePath("/catalog")` calls in the existing rim and category server actions (the only change allowed in action files). |
| C2 | Only categories with at least one published rim are shown (same idea as Stage 6 S5). Order by `sort_order` ascending, then name. With 0 visible categories, show one plain sentence and a link to `/catalog`. |
| C3 | Cover: placeholder first. A config array (one file, for example `src/lib/categories/covers.ts`) maps category slug to an optional image path under `public/categories/<slug>.webp`. No entry means a neutral surface box with the card's aspect ratio. `categories.cover_key` is NOT used in this stage. No stock photos, no photos from other sites. |
| C4 | Bento grid: on desktop a mix of large and small cards, with size decided by position in the sorted list (not by data), for example the first two cards large, the rest small. 2 columns at 768px, 1 column at 360px. No horizontal scroll. |
| C5 | Card content: cover or placeholder, name, description (clamped to 2 lines, omitted if null), rim count ("12 rims", "1 rim"). The whole card is one link to `/catalog?category=<slug>`. Description text is never behind decoration. |
| C6 | One new small query, `getCategoriesWithCounts()` in `src/lib/catalog/` (explicit columns, no `select *`): categories (`id, name, slug, description, sort_order`) with their `rim_categories` joined to `rims(id, thumb_key)`. The count includes only rims that have a thumbnail key, so it matches what `/catalog` shows. RLS already limits links to published rims. Publishable key only, no cookies. |
| C7 | Public nav gets a "Categories" link between "Home" and "Catalog", with the same active state style as the others. The homepage is not changed in this stage. |
| C8 | All colors from CSS variables, theme (light and dark) and stripe rules from 7c apply. No hardcoded colors. No stripes behind text or photos. |
| C9 | No new dependencies, no schema or RLS changes, no URL-synced filters, no category detail page, no animation beyond 150ms color and border transitions. Respect reduced motion. |

## Tasks (one per session, commit after each working step)

1. Query and data: `getCategoriesWithCounts()`, covers config file (empty or with commented example), `revalidatePath("/categories")` in the existing actions. No UI yet.
2. Page skeleton: `/categories` route with metadata (own title and description), breadcrumb and header block in the same style as `/catalog`, nav link, empty state.
3. Bento grid and card: sizes per C4, placeholder box, 2-line clamp, count, link. Mobile pass at 360px.
4. Theme and data check: both themes, real categories, a long category name and long description, 1 and many rims, a category with 0 published rims (must be hidden), at 360 and 1400px.
5. Final review (report only): acceptance checks, keyboard, reduced motion, review skills. Do not fix.

## Rules

- Public pages never import admin code, `requireAdmin`, `src/lib/auth`, or `src/lib/roblox`. No cookies read. Never use the secret key.
- Minimal diff, no extra abstractions or features beyond this list. Edit existing files minimally; never rewrite one from scratch.
- Images (when a cover exists): plain `<img>` with width and height or an aspect-ratio box, alt text (the category name), `loading="lazy"`.
- If something is unclear, stop and ask. Do not invent a visual style.

## Out of scope

Homepage changes, cover upload or `cover_key` usage, category detail page, sorting or search on this page, translation, pagination, SEO extras and Open Graph (Stage 8), any schema or RLS change.

## Acceptance criteria

1. `/categories` lists only categories with at least one published rim with a thumbnail, ordered by `sort_order`. A category with 0 such rims does not appear.
2. Each card links to `/catalog?category=<slug>` and the catalog opens with that category selected.
3. Counts match the number of results the catalog shows for that category.
4. Placeholder boxes render without a cover entry; adding `public/categories/<slug>.webp` plus a config entry shows the photo.
5. Layout works at 360, 768, 1100, 1400px with no horizontal scroll. Long names and descriptions do not break the card.
6. Both themes pass the 7c contrast rules for text and borders.
7. Keyboard only: nav link, every card, and visible focus work. Reduced motion respected.
8. After a rim or category change in admin, `/categories` updates right away (revalidatePath) and within a minute otherwise.
9. Build route table shows `/categories` as static (○).
10. `git grep -n "SUPABASE_SECRET_KEY" -- src` is empty; no public file imports from `src/lib/auth`, `src/lib/roblox`, or admin code.
11. `git grep -nE "#[0-9a-fA-F]{3,8}" -- src/components src/app` hits only the global CSS file.
12. `npm run lint`, `npm run typecheck`, `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff. Check only planned files changed and that the query selects explicit columns.
2. Test criteria 1 to 8 in a private window and on your phone, in both themes. Temporarily unpublish all rims of one category to confirm it disappears.
3. Drop car photos into `public/categories/` later and add entries to the covers config.
4. `git diff --stat main...HEAD`, then merge.

## If in doubt

Stop and ask. Do not guess.
