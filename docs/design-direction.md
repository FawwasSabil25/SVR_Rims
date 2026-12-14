# Design direction (v2)

Status: updated 2026-12-14 for Stage 7. Applies to the public pages (catalog in 7a, homepage in 7b). The admin UI stays plain until Stage 7d.
Priority: this file wins over skills and over `docs/design-references.md`. A stage spec wins over this file only for the items it lists explicitly.

## Mood

Image-led. The rim photo is the hero of every cell. UI chrome stays quiet so the wheels stand out. Dense, hairline-bordered layout. The color theme is decided separately in Stage 7c; until then everything is neutral.

## Colors (neutral baseline until Stage 7c)

- No color literals inside components. Every color comes from CSS variables defined in one place (global CSS): `--bg`, `--surface`, `--border`, `--text`, `--muted`, `--accent`, `--accent-text`, `--focus`.
- Baseline values are the old dark palette: bg `#111214`, surface `#1A1C20`, border `#2A2D33`, text `#F2F3F5`, muted `#9AA0AA`, accent `#FF7A1A`, text on accent `#111214`.
- Focus ring: 2px accent outline with 2px offset, always visible.
- Accent is used sparingly: Copy button, active chips, highlighted cell, key links.
- Text contrast AA minimum.
- One theme only until 7c. No toggle yet.

## Theme direction (built in Stage 7c, not before)

Confirmed by the owner: a vintage racing stripe theme, loosely inspired by old Toyota IMSA liveries.
- Light theme: white background with red, orange, and yellow stripes.
- Dark theme: dark navy background with blue to light-blue stripes.
- Only the color combination and a stripe motif. No logos, no brand names, no recreation of any real livery.

Suggested, NOT confirmed yet:
- Stripes are decoration only, never behind text or rim photos.
- Yellow is never used for text on white.
- Dark and light follow the device setting, with a manual toggle.
- At most one large stripe element per page; thin stripes as dividers elsewhere.

To check before locking the theme: real rim thumbnails on both themes, and long rim names in a heavy italic uppercase style.

## Typography

- One family via `next/font/google` (no new dependency). Heading weight 700, body 400 to 500.
- Page title: large with tight line height. Cell name: 16px semibold. Spec line and chips: 13px, muted.
- At most 2 weights and 5 sizes across the public pages (title, stat number, body, small, nav).

## Layout (public pages)

- Max content width 1400px. Side padding 16px on mobile, 24px or more on desktop.
- Catalog page, top to bottom: floating nav, breadcrumb, header block (title on the left; short description and search on the right; stacked on mobile), stat row, round rim row, brand picker, "All rims" section (result count, Clear all, Filters button), hairline grid, footer.
- Filters sit behind one "Filters" button at every screen size. The panel holds the existing chip groups with a small muted label above each group. Chips: min tap target 40px high; inactive = surface + border + muted text; active = accent border and text on a subtle accent-tinted surface.
- Grid columns: 2 at 360px, 3 at 768px, 4 at 1100px, 6 at 1400px and up. Cells share 1px borders with no gaps. The grid container has a 12px radius; cells themselves are flat.
- Rim cell: square (1:1) thumbnail with `object-fit: cover`, then in order: Wheel Name (semibold), Brand (muted, if known), spec line (Color, Finish, Lugs Pattern, Construction, Profile; known values only), tag chips (if any), Copy Asset ID button full cell width. Hover: border lightens slightly. No lift, no scale, no shadow animation.
- Copy button: accent fill, "Copy Asset ID". Copied state for about 2 seconds: label "Copied", surface fill with an accent border. Announced to screen readers (aria-live polite).
- Highlighted cell (`/rims/[slug]`): 2px accent ring and a slightly lighter surface, scrolled into view on load. No pulse or flash.
- Empty and error states: plain centered text, one sentence, plus a Clear all button when filters or search are active. No illustrations.
- Footer: small muted centered text with the disclaimer "Unofficial fan site. Not affiliated with Roblox or Car Driving Indonesia."

## Motion

Only color and border transitions of about 150ms for hover and focus. No other motion in Stage 7a. Any motion added later (for example the round rim row) must stop when the device asks for reduced motion.

## Homepage

Specified in its own stage spec (7b).
