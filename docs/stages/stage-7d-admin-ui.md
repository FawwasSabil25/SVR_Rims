# Stage 7d: Admin UI restyle

Branch: `stage-7d-admin-ui` (branch from `main`, after 7c is merged)
Read first: `AGENTS.md`, `docs/design-direction.md`, `docs/stages/stage-7c-theme.md`, `docs/stages/stage-4-rims.md`, the SRS sections for admin, and the current code under the admin routes.
Priority if documents disagree: this spec, then `docs/design-direction.md`.
Skills: `design-taste-frontend` (execution only), `antislop-ui`, `antislop-layoutmobile`; review with `web-design-guidelines` and `code-review-and-quality`. No `ui-ux-pro-max`, `impeccable`.

## Prerequisite (owner decides before starting)

The admin form currently throws errors from server actions, which production redacts and which loses typed input. Recommended: do the small error-handling stage first (return error values, `useActionState`, keep typed input) so this restyle does not touch the same forms twice. If the owner skips it, say so in the first message of the session and do not touch error handling in 7d.

## Goal

The admin looks like it belongs to the same product: it uses the 7c theme tokens (light and dark), the same type, and the same control styles. Behavior does not change at all.

## Decisions

| # | Decision |
| --- | --- |
| A1 | Visual only. Every route, server action, form field name, validation rule, and permission stays as is. No schema, RLS, or env changes. No new dependencies. |
| A2 | Admin reuses the global CSS variables from 7c, including the theme toggle. The old admin `--background` and `--foreground` variables are replaced by the shared ones, with a minimal diff. |
| A3 | Admin pages stay `noindex` and are never linked from the public pages. |
| A4 | No stripes inside forms or tables. At most one thin stripe divider in the admin header. |
| A5 | Dense and plain: an admin is a tool, not a showcase. Clear hierarchy, readable tables, large enough tap targets (40px) for the actions used on a phone. |
| A6 | `requireAdmin()` stays the first call of every server action and protected page. Do not move or wrap it. |

## Step 0 (inventory, no code changes)

List every admin route and component (login, rim list, rim form, taxonomy pages for brand, color, finish, tag, any others), with the file path. The owner confirms the list before Task 2.

## Tasks (one per session, commit after each working step)

1. Inventory (Step 0) and the admin shell: layout, header with nav (the tidied menu from 5d stays grouped as it is), theme tokens and toggle, page container, headings.
2. Shared form controls: inputs, selects, buttons (primary, secondary, danger), checkboxes, chips, focus states, disabled and loading states, inline messages. Styles only, via classes and variables.
3. Rim list and rim form: table or list layout, status badge (Draft or Published), the Roblox preview block and the manual-upload `<details>`, image preview sizes, sticky action bar on mobile if it already exists (do not add new features).
4. Taxonomy pages (brand, color, finish, tag) and login page.
5. Final review: acceptance checks, keyboard, 360px, both themes, review skills. Report findings, do not fix.

## Rules

- Minimal diff. Edit existing files; never rewrite one from scratch.
- Colors only through variables. Destructive actions use a danger variable and keep their existing confirmation.
- Do not change copy that explains behavior (errors, confirmations); only restyle.
- Never log or display secrets, tokens, or user ids.
- If something is unclear, stop and ask.

## Out of scope

New admin features, error-handling changes (unless the prerequisite stage is done separately), bulk actions, user accounts, public submission flow, analytics.

## Acceptance criteria

1. Every admin flow still works end to end: login, create rim (Roblox fetch and manual upload), edit, publish, unpublish, delete, and every taxonomy create, edit, delete. Public pages update as before.
2. Non-admin users are still blocked on every admin route and action (spot check logged-out and non-admin).
3. Both themes render the admin correctly at 360 and 1400px; no horizontal scroll at 360px except inside a table container.
4. Keyboard only: all controls reachable, visible focus, forms submittable.
5. Contrast: text 4.5:1 and control borders 3:1 in both themes (reuse the 7c method).
6. `git diff` shows no changes to action files, validation, `src/lib`, `proxy.ts`, or migrations.
7. `grep -rnE "#[0-9a-fA-F]{3,8}" src` hits only the global CSS file. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing.
8. `npm run lint`, `npm run typecheck`, `npm run build` pass.

## Owner steps after the agent finishes

1. Click through every admin flow in both themes, on desktop and phone.
2. Check logged out: admin URLs redirect or block.
3. `git diff --stat main...HEAD` (expect styles and markup only), then merge.
4. Next: Stage 8 (SEO, performance, pagination, canonical for `/catalog` vs `/rims/[slug]`), then Stage 9 (launch, verify error messages in production on Vercel).
