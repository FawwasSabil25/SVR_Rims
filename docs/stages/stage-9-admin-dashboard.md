# Stage 9: Admin dashboard rework

Branch: `stage-9-admin-dashboard` (branch from `main`; if Stage 7i/7j is not merged yet, branch from `stage-7j-whats-next-polish`)
Read first: `AGENTS.md`, `docs/design-direction.md`, `docs/stages/stage-7c-theme.md`, `docs/stages/stage-7d-admin-ui.md`, `docs/stages/stage-2-auth.md`, `docs/stages/stage-4-rims.md`, the current admin layout, nav, rim list and rim form, and `docs/references/admin-dashboard.png` (layout reference, see Reference).
Priority if documents disagree: this spec, then `docs/design-direction.md`.
Skills: `antislop-ui` and `antislop-layoutmobile` for layout, `antislop-copywriting` for visible text, `vercel-react-best-practices` for the server and client split, `security-and-hardening` for the search endpoint. Review with `web-design-guidelines` and `code-review-and-quality`. Do NOT use `ui-ux-pro-max`, `impeccable`, `reverse-engineer-anything`.

## Goal

Make the admin feel like a real admin dashboard instead of a plain page list. A persistent sidebar, a header with an always-visible search bar, a dashboard home with real numbers, and a proper rim list (tabs, filter, sort, pagination). A "Users" menu item is added now as a "Coming soon" placeholder so the shell is ready for public accounts and moderation later.

## Reference

`docs/references/admin-dashboard.png` is a layout reference only: left sidebar with grouped menu, header with page title, search and profile, four stat cards, a tabbed table with filter and pagination, and a card gallery. Do not copy its colors, fonts, logo or imagery. Use the 7c tokens, both themes, and the existing stripe motif only as decoration (never behind text). The owner adds the image to `docs/references/` before the agent starts.

## Decisions

| # | Decision |
| --- | --- |
| A1 | Admin layout: a left sidebar on desktop (md and up) that becomes a drawer opened from a menu button on small screens, and a top header bar. Existing admin pages keep working inside the new shell; existing URLs do not change. |
| A2 | Sidebar items, grouped with small muted group labels: MENU (Dashboard, Rims), CATALOG DATA (Brands, Colors, Finishes, Categories), SOON (Users with a "Coming soon" badge). A "View site" link at the bottom. Active item is clearly marked. Exact existing route names come from Step 0. |
| A3 | Header: page title, global search bar (always visible), theme toggle, and an account area showing who is signed in (from existing auth) with sign out. No new auth logic. |
| A4 | Global search: searches rims by name, brand, and Asset ID. Server side, admin only, behind the existing admin guard. Minimum 2 characters, debounced, top 8 results in a dropdown with thumbnail, name, brand, status, linking to that rim's edit page. Keyboard: `/` focuses the bar, arrows move, Enter opens, Esc closes. Enter with no selection goes to the rim list with the query applied. Wildcard characters in the query are escaped. No new dependency. |
| A5 | Dashboard home: four stat cards with real counts only (total rims, published, draft or unpublished, brands). No percentages, no "vs last month", no fake trend. Below it a "Recently added" row of rim cards (thumbnail, name, brand, status) and a small "Needs attention" list built only from data that is actually computable (for example rims without an image, rims without a category). |
| A6 | Rim list: tabs All / Published / Draft with counts, filter by brand and category, sort, server-side pagination (default 20 per page), and the existing edit and delete actions with their current confirmation. The search query (`q`) and tab are kept in the URL. On small screens rows become stacked cards. |
| A7 | Users: a placeholder page at its own route showing "Coming soon" and one or two lines about what is planned (public accounts, favorites, uploads). No data, no tables, no queries, no auth change. The route is behind the admin guard. |
| A8 | Reads only for the new numbers and search. No schema changes, no RLS changes, no new tables. Existing server actions keep their logic; only their surrounding UI may move. Public pages are untouched. |
| A9 | Copy is English, casual, short. Admin is not translated (keep consistent with the current admin). |
| A10 | Motion: only 150ms color and border transitions, plus the drawer open and close, which must respect reduced motion. |

## Open decisions (owner confirms; defaults apply if unanswered)

| # | Question | Default |
| --- | --- | --- |
| O1 | Page size of the rim list | 20 |
| O2 | Should Dashboard become the landing page after login, replacing the current landing? | Yes |
| O3 | Which counts on the four stat cards | Total, Published, Draft, Brands |

## Step 0 (inventory, no code changes)

Report: the admin routes and layout file, the current nav component, how the admin guard is applied (layout level or per page), how the rim list is built and queried, which helpers already exist for counts and queries, where theme tokens and the account or sign-out control live, and anything in the current admin that conflicts with this spec. Stop and ask only if something conflicts; otherwise continue.

## Tasks (commit after each working step; run lint, typecheck and build after each task)

1. Shell: sidebar with groups and active state, mobile drawer, header with title, theme toggle and account area, "View site" link, and the Users placeholder route. Search bar is present but inert until Task 2. Existing pages render inside unchanged.
2. Global search: the endpoint (server side, admin guard, escaped query, min length, limit 8), the dropdown with keyboard support, and the Enter fallback to the rim list.
3. Dashboard home: four stat cards, "Recently added", "Needs attention", and the landing change (O2).
4. Rim list: tabs with counts, filter, sort, pagination, URL state, mobile cards, existing row actions.
5. Hardening and mobile pass: signed-out access to every new route and to the search endpoint, empty states (0 rims, no results), long names, 360px and 1400px in both themes, keyboard only, reduced motion. Fix only what breaks the acceptance criteria.
6. Final review (report only): acceptance checks, greps, security review of the search endpoint, review skills. Report findings, do not fix.

## Rules

- Minimal diff. Edit existing files; do not rewrite one from scratch. Reuse existing components, queries and actions.
- Colors only through CSS variables from 7c. No stripes behind text.
- Do not touch public pages, `/api/feedback`, the Discord helpers, `supabase/`, `proxy.ts`, or env files. No new dependencies.
- Never log search queries or admin data. Never expose the secret key to the client.
- Public routes `/` and `/catalog` must stay static in the build route table.
- If something is unclear, stop and ask. Do not invent features or numbers.

## Out of scope

Real users, accounts, favorites, uploads, moderation queue, analytics or trend charts, notifications, bulk edit, new filters beyond brand and category, translation of the admin, and any change to public pages.

## Acceptance criteria

1. Every admin route renders inside the new shell with the sidebar, header and search bar visible; the active menu item is marked.
2. Sidebar is a drawer below md and works with keyboard and touch; at 360px nothing overflows.
3. Search: typing 2 or more characters shows up to 8 matching rims by name, brand or Asset ID; selecting one opens its edit page; `/` focuses the bar; Esc closes; a query containing `%` or `_` does not match everything.
4. The search endpoint and all admin routes, including Users, return nothing and redirect or refuse when signed out.
5. Dashboard shows four real counts that match the database, no invented percentages, and "Recently added" and "Needs attention" reflect real data; with 0 rims all sections show clean empty states.
6. Rim list: tabs show correct counts; filter, sort and pagination work together; tab, `q` and page survive reload and back navigation; edit and delete still work with their existing confirmation.
7. Users page shows "Coming soon", makes no data queries, and is behind the admin guard.
8. Both themes and 360 / 768 / 1100 / 1400px: no horizontal scroll, no clipped text.
9. Keyboard only: sidebar, drawer, search, tabs, filters, pagination and row actions are operable with visible focus.
10. `/` and `/catalog` are still static in the build route table; `grep -rn "SUPABASE_SECRET_KEY" src` shows it only in server-only code; no new `NEXT_PUBLIC_` variables.
11. `grep -rnE "#[0-9a-fA-F]{3,8}" src/components src/app` hits only the global CSS file.
12. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff, especially the search endpoint and anything that touches the admin guard.
2. Use it for real: add, edit, unpublish and delete a rim; search by name, brand and Asset ID; try signed out in a private window.
3. Check on your phone, both themes.
4. `git diff --stat main...HEAD`, then merge.

## If in doubt

Stop and ask. Do not guess.
