# Design direction

Status: DRAFT by owner, applies to the public catalog (Stage 6).
Priority: this file wins over skills and over docs/design-references.md.
Admin UI stays plain and is not covered here.

## Mood
Dark, image-led, "garage showroom". The rim photo is the hero of every card.
UI chrome stays quiet so the wheels stand out. One theme only, no light mode, no theme toggle.

## Color (proposal, verify contrast with antislop-human, AA minimum)

- Background:   #111214
- Surface (cards, panels): #1A1C20
- Border:       #2A2D33
- Text:         #F2F3F5
- Muted text:   #9AA0AA
- Accent:       #FF7A1A (buttons, active filter chips, highlight ring)
- Text on accent: #111214
- Focus ring:   2px accent outline with 2px offset, always visible
- Use accent sparingly: Copy button, active chips, highlighted card. Nothing else.

## Typography

- One family via `next/font/google` (no new dependency): a clean sans for
  everything. Heading weight 600-700, body 400-500.
- Page title: large, tight line height. Card name: 16px semibold. Spec line
  and tags: 13px, muted.
- No more than 2 weights and 4 sizes across the catalog.

## Layout

- Max content width ~1200px, 16px side padding on mobile, 24px+ on desktop.
- Header block: title, one-line intro, search box (full width on mobile).
- Filter bar below search. Below 768px, filters collapse behind one
  "Filters" button that toggles a panel.
- Result count and "Clear all" on the same row, above the grid.
- Grid columns: 2 at 360px, 3 at 768px, 4 at 1100px+. Gap 12px mobile, 16px desktop.
  (Change to 1 column at 360px if two columns feel cramped.)

## Rim card
- Image on top, square (1:1) with object-fit: cover, thumbnail only.
- Below the image, in order: Wheel Name (semibold), Brand (muted, if known), spec line (Color, Finish, Lugs Pattern, Construction, Profile; only known values), tag chips (if any), Copy Asset ID button at the bottom.
- Card surface with 1px border, 12px radius. Hover: border lightens slightly.
  No lift, no scale, no shadow animation.
- Copy button: full card width, accent fill, "Copy Asset ID" label.
Copied state: label changes to "Copied" and the fill turns to surface color with an accent border, for about 2 seconds.
- Tag chips: small, surface-colored with a border, no accent.

## Highlighted card (/rims/[slug])

- Accent 2px ring around the card plus a slightly lighter surface.
- Scrolled into view on load. No pulse or flash animation.

## Filter chips

- Inactive: surface + border + muted text. Active: accent border and text on
  a subtle accent-tinted surface. Min tap target 40px high.
- Groups have a small muted label above their chips.

## Empty and error states
- Plain centered text, one sentence, plus a Clear all button when filters or search are active. No illustrations.

## Motion
- Only color/border transitions of about 150ms for hover and focus.
  Nothing else moves.

## Footer

- Small muted text, centered, with the unofficial fan site disclaimer.
