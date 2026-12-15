# Stage 7e: Translation (English and Indonesian)

Branch: `stage-7e-i18n` (branch from `main`, after the UI tweaks are merged)
Read first: `AGENTS.md`, `docs/design-direction.md`, `docs/stages/stage-6-catalog.md`, `docs/stages/stage-7b-homepage.md`, `docs/stages/stage-7c-theme.md`, `docs/stages/stage-7d-admin-ui.md`, the root layout and its theme-init inline script, the nav component, and the shared admin header.
Priority if documents disagree: this spec, then `docs/design-direction.md`.
Skills: `antislop-copywriting` for visible text; `vercel-react-best-practices` for the server and client split; review with `web-design-guidelines` and `code-review-and-quality`. Do NOT use `ui-ux-pro-max`, `impeccable`.

## Goal

The whole interface (homepage, catalog, rim pages, admin) is available in English and Indonesian, switchable by the visitor. Only the interface text is translated. Car and wheel terms, and everything that comes from the database, stay as they are.

## Decisions

| # | Decision |
| --- | --- |
| I1 | Two languages: English (`en`, default) and Indonesian (`id`). URLs do NOT change (no `/id` or `/en` prefix). |
| I2 | Every new visitor starts in English, whatever the browser language. A toggle ("EN" / "ID" pill) sits in the public nav next to the theme toggle and in the admin header. The choice is saved in `localStorage` key `locale` (try/catch on every access) and in a cookie `locale` (written only when the toggle is used: `SameSite=Lax`, `Path=/`, one year). |
| I3 | Public pages read ONLY `localStorage`, on the client. They never call `cookies()` or `headers()`, so they stay statically generated (`revalidate` unchanged). The admin layout reads the cookie on the server (admin is already dynamic), so admin renders in the right language with no flash. |
| I4 | No new dependency. Dictionaries are plain TypeScript files `src/lib/i18n/en.ts` and `src/lib/i18n/id.ts`. `en.ts` defines the key set; `id.ts` must satisfy the same type, so a missing key is a type error. A small `t(locale, key, values)` function supports `{name}` interpolation and a tiny plural helper (English: one or other; Indonesian: one form). |
| I5 | Public rendering: pages stay server components. Text is rendered through a small client component `<T k="key" values={...} />` that reads the locale from a provider; server render and first paint are English, and after hydration the saved locale applies. A `useT()` hook covers attributes in client components (placeholder, aria-label, title, alt). For attributes on server components, move that element into a small client wrapper or child. Accepted trade-off: Indonesian visitors can see English for a moment on first paint. |
| I6 | `<html lang>` follows the locale. There must still be exactly ONE inline script in the code: extend the existing theme-init script to also set `lang` from `localStorage`. Admin sets `lang` on the server from the cookie. |
| I7 | Page metadata (title, description, Open Graph) stays English in this stage. Noted for Stage 8. |
| I8 | Server action messages (the `throw new Error("...")` strings) stay English and unchanged; this stage does not touch action files. List them in the evidence; they are handled in the later error-handling stage by mapping error codes to dictionary keys. |
| I9 | No cookies read on public pages, no new queries, no schema or env changes, no layout redesign. |

## What is translated

All interface text written by us: navigation, breadcrumb, skip link, hero and section headings and copy, buttons, labels, placeholders, helper and field descriptions, table headers, status labels, empty and error states shown by components, confirmation texts, `aria-label`s and other accessible names, stat labels, footer disclaimer, and the same for every admin page (shell, rim list, rim form, taxonomy pages, dashboard, login).

## What is NOT translated (identical in both languages)

- Data from the database: rim names, brand names, color names, finish names, tag names, and any text typed by the owner.
- The wordmark ("SEVERE.", "SVR RIMS"), Asset ID values, and the word "Roblox".
- The automotive glossary below.

## Glossary (starting point; the agent lists every word it was unsure about instead of guessing)

Keep in English in both languages: Stance, Drag, Drift, Drift-style tags and all tag names, Brand, Finish, Lugs Pattern, Rim Construction, Rim Profile, Tags, Asset ID, Lugs, Centerlocks, Monoblock, 2-piece, 3-piece, Flat / No Dish, Dish, Deep Dish, OEM, VIP, JDM.

Translate (suggested Indonesian):

| English | Indonesian |
| --- | --- |
| Home | Beranda |
| Catalog | Katalog |
| Rims, Rim | Velg |
| Wheel Name | Nama Velg |
| Color | Warna |
| Search | Cari |
| Filters | Filter |
| Clear all | Hapus semua |
| Copy Asset ID | Salin Asset ID |
| Copied | Tersalin |
| Fresh arrivals | Baru masuk |
| Browse catalog | Lihat katalog |
| Draft | Draf |
| Published | Terbit |
| Save | Simpan |
| Cancel | Batal |
| Delete | Hapus |
| Edit | Ubah |
| Sign out | Keluar |

Tone for Indonesian: natural and short, address the reader as "kamu", no slang (no "gw" or "lo"), no word-for-word translation. If a car word is normally said in English by Indonesian car fans, keep it in English.

## Tasks (one per session, commit after each working step)

1. Infrastructure: the two dictionary files with a handful of keys, `t()` with interpolation and plurals, `LocaleProvider`, `<T>` and `useT`, the toggle component (in the public nav and the admin header), the `localStorage` plus cookie handling, the `lang` update in the existing inline script, and the admin layout reading the cookie. Prove it by translating only the nav, the footer, and the admin header.
2. Public homepage: every text on `/` (hero, search block, pills, data row, name strip, Fresh arrivals, Browse by brand, Gallery, closing block).
3. Public catalog and rim page: `/catalog` and `/rims/<slug>` (breadcrumb, header block, stat row, round rim row, brand picker, results bar, Filters panel and its group labels, cell labels, Copy button states and the aria-live message, empty states, result counts with plurals).
4. Admin shell, rim list, taxonomy pages, dashboard, and login.
5. Admin rim form (labels, descriptions, chips text, Finish guide, hints, buttons, validation texts rendered by components).
6. Final review (report only): key parity, leftover hardcoded strings, 360px with Indonesian text, static generation check, security greps, the review skills.

## Rules

- Never change a data value, a form field name or value, a server action, validation, a route, or a permission.
- Public code must not import admin code, `requireAdmin`, `src/lib/auth`, or `src/lib/roblox`.
- Keep layouts intact: Indonesian text is often 10 to 30 percent longer; wrapping, clamping, and truncation must still work.
- Minimal diff otherwise; no new dependencies; all colors via CSS variables.
- If a word or sentence is unclear, stop and ask. Do not invent product copy beyond translating what exists.

## Out of scope

Translated URLs or locale prefixes, translated metadata and Open Graph, translated database values, translated server action messages, a third language, automatic language detection, right-to-left support.

## Acceptance criteria

1. The toggle switches all interface text on `/`, `/catalog`, `/rims/<slug>`, and every admin page; the choice survives reload and navigation; a first visit is always English.
2. Data values and glossary terms are identical in both languages.
3. `en.ts` and `id.ts` have exactly the same keys and no empty values (a check script's output is shown).
4. No hardcoded interface string is left in public or admin components (grep evidence plus a list of intentional exceptions).
5. `/` and `/catalog` are still statically generated (build route table) and no `cookies()` or `headers()` call exists in public code.
6. Exactly one inline script exists in the code and it still sets the theme without a flash.
7. `<html lang>` is correct in both languages (public after hydration, admin from the server).
8. Both languages at 360px and 1400px, both themes: no horizontal page scroll, no clipped text, no broken layout.
9. Admin renders in the saved language from the first paint (no flash); admin actions and their English error messages are unchanged and listed.
10. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read the full English and Indonesian table (the agent prints it) and correct any wording that sounds unnatural.
2. Test in a private window: first visit is English, toggle to ID, reload, navigate, open an admin page.
3. Check at 360px in Indonesian.
4. `git diff --stat main...HEAD`, then merge.
