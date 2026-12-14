# Stage 7a: Catalog layout

Branch: `stage-7a-catalog-layout` (branch from `main`)
Read first: `AGENTS.md`, `docs/design-direction.md` (v2), `docs/design-references.md`, `docs/stages/stage-6-catalog.md`, `docs/PRD.md` (sections 4.1 to 4.5, 6, 7, 9), `docs/SRS.md` (the "Public catalog (Stage 6)" section).
Priority order if documents disagree: this spec, then `docs/design-direction.md`, then `docs/design-references.md`, then the Stage 6 spec. This spec overrides the rule in `design-references.md` that only the "Adopt in Stage 6" patterns are in scope: the patterns listed below are in scope.
Skills: `design-taste-frontend` for execution quality and its screenshot loop only (the visual direction is `design-direction.md`; do not use the skill's own direction library). `antislop` (core, plus `antislop-ui`, `antislop-layoutmobile`, `antislop-human`; `antislop-copywriting` for visible text). `vercel-react-best-practices` for the server and client split. Review with `web-design-guidelines` and `code-review-and-quality`. Do NOT use `ui-ux-pro-max`, `impeccable`, or `reverse-engineer-anything`.

## Goal

The public catalog moves to `/catalog` with a new layout built on the UI/UX patterns of the reference site. Behavior does not change: same data, search, filters, copy button, and highlight. `/` temporarily redirects to `/catalog` until the homepage arrives in 7b. Colors stay neutral (CSS variables); the theme comes in 7c.

## Reference rules (PRD 6.4)

Only UI/UX patterns are taken: structure, order, hierarchy, and interaction. No text, images, icons, logos, brand assets, or code are copied, and the reference site's source is never opened or inspected. The owner attaches reference screenshots in the session; use them only as a layout guide. All copy is our own and in English.

## Decisions

| # | Decision |
| --- | --- |
| L1 | New route `/catalog`. `/` redirects to it (temporary, not permanent) until Stage 7b. `/rims/[slug]` keeps its URL and behavior, rendering the same new catalog with that rim highlighted. Unknown or draft slug still returns not-found. |
| L2 | Stage 6 decisions S1 to S8 still hold: search and filtering in the browser over the full list, OR within a group and AND across groups, newest first, options derived from published rims, Asset ID never printed as text, no URL-synced filters, no sorting, no pagination. |
| L3 | No hardcoded colors in components. All colors come from the CSS variables described in `design-direction.md`. |
| L4 | No new data and no new queries. Everything shown is derived from the list that `getPublishedRims()` already returns. |
| L5 | No new dependencies. No schema or RLS changes. Public pages never import admin, auth, or Roblox code, and use only the publishable key. |

## Patterns adopted in 7a

| # | Pattern | Our mapping |
| --- | --- | --- |
| P1 | Floating navigation bar | Rounded, slightly translucent bar with the "SVR RIMS" wordmark (links to `/`) and a "Catalog" link. |
| P2 | Breadcrumb line above the title | "Home / Catalog". |
| P3 | Large title on the left, short description and search on the right | Title "All rims", one-line description, search box. Stacked on mobile. Search is the first interactive element after the skip link. |
| P4 | Row of key numbers | Counts of published rims, brands, and colors, computed from the full list (not the filtered one). A stat with a count of 0 is not shown. |
| P5 | Row of round rim photos | The 10 newest rims as circular thumbnails with the name below, each a link to `/rims/<slug>`. Horizontally scrollable on mobile. Static: no motion in 7a. |
| P6 | Series picker as boxes | Brand boxes (name and count), only brands that exist among published rims. Clicking a box toggles that brand in the same Brand filter state the chips use. An "All" box clears only the Brand group. |
| P7 | Section heading, compact control bar, and Filters button | "All rims" heading with the result count, a Clear all button, and one "Filters (n)" button that opens the panel of chip groups (n = active filter count). |
| P8 | Dense grid with thin shared borders | Hairline grid and cell content as described in `design-direction.md`. |

Not adopted (out of scope): ads, fitment checker, photo upload, quiz, articles, calculators, multi-column footer, running-text strip, photo gallery, hero photo.

## Tasks (one per session, commit after each working step)

1. Routing: add the `/catalog` page rendering the existing catalog component; make `/` redirect to `/catalog`; leave `/rims/[slug]` working; add `revalidatePath("/catalog")` next to the existing `revalidatePath("/")` calls in the existing actions (the only change allowed in action files). Metadata (title, description) for `/catalog`.
2. Shell: CSS variables with the baseline values, floating nav, breadcrumb, header block (title, description, search), footer. Nothing else moves yet.
3. Stat row, round rim row, brand picker (derived from the existing list; the picker shares the existing filter state).
4. Results bar and Filters button with its panel (the existing chip groups moved into the panel), result count, Clear all, active filter count.
5. Hairline grid and rim cell restyle with the column counts from `design-direction.md`, highlighted cell, and the mobile pass at 360px.
6.x

## Rules

- Public pages never import admin code, `requireAdmin`, `src/lib/auth`, or `src/lib/roblox`. No cookies are read on them. Never use the secret key.
- Keep the change minimal: no extra abstractions, files, or features beyond this list. Edit existing files minimally; never rewrite one from scratch.
- Images: plain `<img>` with explicit width and height or an aspect-ratio box, meaningful alt (the rim name), thumbnails only. The first 4 images of the round rim row are eager; every other image is lazy.
- Motion: only color and border transitions of about 150ms. Respect reduced motion.
- If a screenshot or this spec is unclear, stop and ask. Do not invent a visual style.

## Out of scope (do not do)

- The homepage, hero photo, gallery, running text strip, any motion beyond hover and focus.
- Any color theme, stripes, light mode, or theme toggle (Stage 7c).
- Admin UI changes (Stage 7d).
- Pagination, sorting, URL-synced filters, a detail page, new queries, new dependencies, schema or RLS changes.

## Acceptance criteria

1. `/` redirects to `/catalog`. `/catalog` shows only Published rims, newest first. Draft rims never appear.
2. `/rims/<slug>` of a published rim shows the new catalog with that cell highlighted and visible. An unknown or draft slug shows the not-found page.
3. Search, filters, Clear all, the result count, and the Copy Asset ID button behave exactly as in Stage 6 (rerun Stage 6 criteria 4, 5, and 6).
4. Clicking a brand box toggles the same Brand filter as the chips, and the result count updates.
5. Layout matches the structure above at 360, 768, 1100, and 1400px widths. No horizontal scroll at 360px (the round rim row scrolls inside its own container).
6. Keyboard only: skip link, nav, search, round rim links, brand boxes, Filters button and panel, copy buttons, and Clear all are reachable and operable with visible focus. Reduced motion is respected.
7. Network tab on `/catalog`: thumbnails only from the Supabase storage host, no `rbxcdn.com`, no full-size images; the round row's first four load immediately and the rest lazy-load.
8. `grep -rnE "#[0-9a-fA-F]{3,8}" src/components src/app` shows color literals only in the single global CSS file that defines the variables.
9. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing, and no public page or component imports from `src/lib/auth`, `src/lib/roblox`, or admin code.
10. Updating or unpublishing a rim in the admin updates `/catalog` right away (revalidatePath) and within a minute otherwise.
11. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff. Check that only the planned files changed, that no color literal sits in a component, and that `/` is a temporary redirect.
2. Test criteria 1 to 7 in a private window and on your phone.
3. Run `git diff --stat main...HEAD`, then merge.

## If in doubt

Stop and ask. Do not guess.
