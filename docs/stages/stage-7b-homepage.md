# Stage 7b: Homepage

Branch: `stage-7b-homepage` (branch from `main`, after 7a is merged)
Read first: `AGENTS.md`, `docs/design-direction.md`, `docs/stages/stage-7a-catalog-layout.md`, `docs/PRD.md` (sections 3, 6), the current code under `src/app` and the catalog components.
Priority if documents disagree: this spec, then `docs/design-direction.md`, then `docs/design-references.md`.
Skills: same as 7a (`design-taste-frontend` for execution and screenshot loop only, `antislop` family, `vercel-react-best-practices`; review with `web-design-guidelines` and `code-review-and-quality`). Do NOT use `ui-ux-pro-max`, `impeccable`, `reverse-engineer-anything`.

## Goal

`/` becomes a real homepage that introduces the project and leads to `/catalog`. Colors stay neutral CSS variables (theme is 7c). Reference-site rules from 7a still apply: patterns only, never copy text, images, icons, code, and never inspect the reference source. All copy is our own, English.

## Step 0 (before any task)

The owner tweaked the 7a UI after review. Read the current code and reuse its components, spacing, and variables. Do not rebuild what exists (nav, footer, stat row, round rim row, brand boxes). If a piece must be shared between `/` and `/catalog`, move it with a minimal diff, do not rewrite it.

## Decisions

| # | Decision |
| --- | --- |
| H1 | `/` renders the homepage (remove the temporary redirect). `/catalog` and `/rims/[slug]` unchanged in behavior. |
| H2 | No new queries. Everything dynamic comes from the list `getPublishedRims()` already returns. Static page with the same `revalidate` as the catalog; `revalidatePath("/")` already exists in the actions. |
| H3 | Photos are placeholders first. A photo slot takes an optional `src`; with no `src` it renders a neutral surface box with the right aspect ratio. No stock photos, no photos from other sites. The owner will drop in his own screenshots later (files under `public/home/`, referenced in one config array). |
| H4 | The homepage must still work with 0 rims published (hide rim sections, keep hero and gallery). |
| H5 | No new dependencies, no schema or RLS changes. Public pages never import admin, auth, or Roblox code; publishable key only; no cookies. |
| H6 | Rim photos on the homepage are thumbnails only, plain `<img>`, with width/height or aspect-ratio box. |

## Sections, top to bottom

1. Floating nav (existing) with links "Home" and "Catalog".
2. Hero: large headline (our own words), one sentence of support text, primary button "Browse catalog" (to `/catalog`), photo slot on one side (below on mobile). No motion.
3. Stat row (existing component, reused).
4. Fresh arrivals: the 4 newest rims as larger cards (thumbnail, name, brand, link to `/rims/<slug>`). A "View all" link to `/catalog`.
5. Browse by brand: brand boxes (name and count). Here a box links to `/catalog` (filters are not URL-synced, so no pre-selection; do not add URL sync).
6. Gallery: 6 to 8 photo slots in a hairline grid (placeholders). Caption optional, plain.
7. Closing block: one sentence and the "Browse catalog" button again.
8. Footer (existing, with the disclaimer).

Metadata for `/`: own title and description. No Open Graph image yet (Stage 8).

## Tasks (one per session, commit after each working step)

1. Routing and skeleton: homepage route, remove the redirect, nav "Home" link, empty section components with headings. Verify `/catalog` and `/rims/<slug>` are untouched.
2. Hero and closing block (with photo slot component and the config array).
3. Stat row reuse, Fresh arrivals, Browse by brand.
4. Gallery and the mobile pass at 360px.
5. Final review: acceptance checks, keyboard, 360px, network tab, review skills. Report findings, do not fix.

## Rules

- Minimal diff. No extra abstractions or features beyond this list.
- Motion: only 150ms color and border transitions. Respect reduced motion.
- No hardcoded colors in components, only CSS variables.
- If something is unclear, stop and ask. Do not invent a visual style.

## Out of scope

Color theme, light mode, toggle (7c). Admin UI (7d). Hero video, carousels, running text strip, articles, SEO extras, Open Graph image (Stage 8).

## Acceptance criteria

1. `/` shows the homepage, `/catalog` and `/rims/<slug>` behave as in 7a, unknown or draft slug still not-found.
2. With 0 published rims `/` renders without errors and without empty rim sections.
3. Fresh arrivals shows the 4 newest published rims; draft rims never appear. Brand boxes only for existing brands.
4. Layout works at 360, 768, 1100, 1400px with no horizontal scroll at 360px.
5. Keyboard only: all links and buttons reachable, visible focus, skip link works. Reduced motion respected.
6. Network tab on `/`: thumbnails only from the Supabase storage host, no `rbxcdn.com`, no full-size images.
7. `grep -rnE "#[0-9a-fA-F]{3,8}" src/components src/app` hits only the global CSS file.
8. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing; no public page imports from `src/lib/auth`, `src/lib/roblox`, or admin code.
9. Publishing or unpublishing a rim in the admin updates `/` right away.
10. `npm run lint`, `npm run typecheck`, `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff, check only planned files changed.
2. Test criteria 1 to 6 in a private window and on your phone, with both 0 and several rims if you can.
3. Drop your own photos into `public/home/` later and update the config array.
4. `git diff --stat main...HEAD`, then merge.
