# Stage 7c: Color theme (vintage stripes, light and dark)

Branch: `stage-7c-theme` (branch from `main`, after 7b is merged)
Read first: `AGENTS.md`, `docs/design-direction.md` ("Theme direction" section), the global CSS file, the current public components.
Priority if documents disagree: this spec, then `docs/design-direction.md`.
Skills: `design-taste-frontend` (execution and screenshot loop only), `antislop-ui`, `web-design-guidelines` for review. No `ui-ux-pro-max`, `impeccable`.

## Goal

Replace the neutral baseline with the confirmed theme: a vintage racing-stripe look loosely inspired by old Toyota IMSA liveries.
- Light: white background with red, orange, and yellow stripes.
- Dark: dark navy background with blue to light-blue stripes.
Only the color combination and a stripe motif. No logos, no brand names, no recreation of any real livery.

## Decisions

| # | Decision |
| --- | --- |
| T1 | Scope: public pages only (`/`, `/catalog`, `/rims/[slug]`). Admin keeps its current look until 7d. |
| T2 | Theme state is a `data-theme="light" or "dark"` attribute on `<html>`. First visit follows the device setting (`prefers-color-scheme`). A toggle lets the visitor override; the choice is stored in `localStorage` (wrapped in try/catch; the page must work without it). |
| T3 | No flash of the wrong theme: a tiny inline script in the root layout sets the attribute before first paint. This is the only inline script allowed. No new dependencies. |
| T4 | All colors still live only in the global CSS file as variables. Components keep using variables. New variables are allowed: `--stripe-1`, `--stripe-2`, `--stripe-3`. |
| T5 | Stripes are decoration only: never behind text, never over rim photos, `aria-hidden`, no motion. At most one large stripe element per page (the hero on `/`, the header block on `/catalog`); thin stripes as dividers elsewhere. |
| T6 | Yellow is never used for text, and never as text or icon color on white. |
| T7 | The toggle is one button in the nav with an accessible name ("Switch to dark theme" or "Switch to light theme"), min 40px tap target, visible focus. |

## Starting palette (agent verifies and adjusts minimally)

These are suggestions. The agent computes contrast and may change a value only to pass the checks below, then lists every change.

Light: bg `#FFFFFF`, surface `#F6F3EE`, border `#CFC8BD`, text `#16181C`, muted `#565C66`, accent `#C62A1F`, accent-text `#FFFFFF`, stripes `#D7261E`, `#F26A1B`, `#F5B800`.
Dark: bg `#0B1020`, surface `#131B33`, border `#38456B`, text `#EEF2FA`, muted `#9AA6C0`, accent `#5AA9FF`, accent-text `#0B1020`, stripes `#1F4FBF`, `#2E7BE8`, `#6CB6FF`.

## Contrast checks (required, show a table in the evidence)

- text, muted, accent (as text), accent-text on accent: at least 4.5:1 in both themes.
- Control borders (inputs, chips, buttons, focus ring) against their background: at least 3:1 in both themes. (Carryover from 7a: the old border was 1.36:1.) Decorative hairlines between grid cells may stay lower but must still be visible; state the ratio.
- Check on: bg, surface, and the highlighted-cell surface.

## Tasks (one per session, commit after each working step)

1. Tokens: light and dark variable sets in the global CSS, `data-theme` handling, inline no-flash script, device-setting default. No toggle yet. Contrast table.
2. Toggle button in the nav, `localStorage` with try/catch, accessible name, keyboard.
3. Stripe motif: hero on `/`, header block on `/catalog`, thin dividers. Decoration only.
4. Theme check with real data: real rim thumbnails (white and dark backgrounds, transparent PNG-like cases), long rim names (80 characters), 2-line clamp, both themes, at 360 and 1400px. Report anything unreadable; fix only color issues.
5. Final review: acceptance checks, keyboard, reduced motion, review skills. Report findings, do not fix.

## Rules

- Minimal diff, no new dependencies, no schema or env changes, no new queries.
- No logos, brand names, or real livery shapes. Stripes are plain straight bands.
- If something looks wrong in both themes, stop and ask before inventing a new palette.

## Out of scope

Admin theming (7d). Fonts changes. Animations of stripes. Any new page or feature.

## Acceptance criteria

1. First visit follows the device setting; the toggle overrides it; the choice survives a reload; with `localStorage` blocked the site still renders correctly.
2. No flash of the wrong theme on reload (test with throttled CPU).
3. Contrast table passes as stated above in both themes.
4. Stripes: aria-hidden, not behind text or photos, not animated; at most one large stripe element per page.
5. Both themes checked with real thumbnails and long names at 360 and 1400px, screenshots attached.
6. Toggle works by keyboard, has an accessible name that changes with the state.
7. `grep -rnE "#[0-9a-fA-F]{3,8}" src/components src/app` hits only the global CSS file.
8. Admin pages look unchanged.
9. `npm run lint`, `npm run typecheck`, `npm run build` pass.

## Owner steps after the agent finishes

1. Look at both themes on your phone and desktop, in a private window.
2. Decide whether the palette feels right. Color changes after this are one-file edits in the global CSS.
3. `git diff --stat main...HEAD`, then merge.
