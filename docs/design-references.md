# Design references

Reference site: https://bmwoemwheelstyles.com/ (landing page, /all-wheels/, and wheel detail pages such as /bmw-oem-wheel-style-32/)

Last reviewed: 2026-12-12

## Rules for using this file

- Only UI/UX PATTERNS are taken from the reference (PRD 6.4). No code, text, images, icons, logos, or brand assets are copied. Do not inspect or reverse-engineer the reference site's source, scripts, or styles.
- All copy, colors, fonts, spacing, and visual style come from `docs/design-direction.md`. If this file and `design-direction.md` disagree, `design-direction.md` wins.
- If this file and `docs/stages/stage-6-catalog.md` disagree, the stage spec wins.
- Only the section "Adopt in Stage 6" is in scope. "Later" and "Do not adopt" are NOT part of Stage 6. Do not build them, even partially.

## Adopt in Stage 6

### Catalog page (reference: /all-wheels/)

| # | Pattern | Our mapping |
| --- | --- | --- |
| R1 | The page opens with a short title, one line of intro, and the search box directly below. Search is the first interactive element. | Header area on `/` with title, one-line intro, search box. |
| R2 | A small stat near the top shows the total count. | Result count (updates with search and filters). |
| R3 | A card is an image on top with a consistent aspect ratio, the name in bold, and one muted line of key attributes below. The whole card is one clear target. | Rim card: thumbnail, Wheel Name, then Brand and specs as a muted line. The Copy button stays a separate control inside the card. |
| R4 | A tiny badge marks a special variant on a card. | Build tags and Style tags as small chips on the card. |
| R5 | Filters sit in a compact control bar with labelled controls, not a permanent sidebar. On small screens they collapse behind one "Filters" button. | Filter groups in a bar or panel. Collapsible panel on small screens (spec item 5). |
| R6 | A "skip to results" link is the first focusable element on the page. | Skip link to the results grid. |
| R7 | A breadcrumb-style context line sits above the page title. | Optional. On `/rims/[slug]` only, a small "All rims" back link. Skip if it adds files or complexity. |
| R8 | The grid is dense and scannable: many cards per row on desktop, a single clear column or two on phones. | Column counts come from `design-direction.md`. |

### Landing area (reference: /)

| # | Pattern | Our mapping |
| --- | --- | --- |
| R9 | The top area is image-led, with search as the main call to action. | Search is the visual focus of the header. No separate marketing landing page. `/` is the catalog. |
| R10 | Section rhythm is consistent: small label, large heading, short intro, then content. | Use the same rhythm for the header block and the results block. |

### Copy interaction (reference: part-number table on the detail page)

| # | Pattern | Our mapping |
| --- | --- | --- |
| R11 | Each copyable value has its own small "Copy" button next to it, and the button gives immediate feedback. | Copy Asset ID button on each card, with the "Copied" state and fallback from the spec (item 8). The Asset ID is never printed as card text. |

## Later (Stage 8 or beyond, NOT Stage 6)

- A dedicated detail page with breadcrumb, previous/next navigation, a stat strip under the title, and a photo gallery. The stage spec says no separate detail page.
- A related-items row at the bottom of a detail page.
- A FAQ-style "quick answers" block for SEO.
- A sort control and a "Show more" incremental loading button. Spec S3 and S4 say no sorting controls and no pagination for now.
- A photo lightbox.
- Stat strip on the detail page that jumps to sections.

## Do not adopt

- Ads, affiliate blocks, and deal banners.
- Garage, accounts, saved items, owner photo uploads, leaderboards, games.
- Calculators, fitment checkers, part-number tables, option-code tables.
- Showing "Not recorded" or placeholders for missing data. Spec S5: unknown values are not shown at all.
- A two-level series-then-chassis picker. Our filters are flat groups (spec S1).
- The reference site's navigation structure, footer link lists, and cross-site menus.

## Skills note for the agent

Design skills (such as `design-taste-frontend`) may suggest their own visual concepts. Do not adopt them. They are used for execution quality and screenshot checks only. The visual direction is `docs/design-direction.md`, and the pattern list is this file.
