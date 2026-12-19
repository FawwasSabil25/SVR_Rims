# Stage 7i: What's Next section

Branch: `stage-7i-whats-next` (branch from `main`)
Read first: `AGENTS.md`, `docs/design-direction.md`, `docs/stages/stage-7b-homepage.md`, `docs/stages/stage-7c-theme.md`, `docs/PRD.md` (sections 3, 8, 9), the current homepage, the shared footer, and the public nav.
Priority if documents disagree: this spec, then `docs/design-direction.md`.
Skills: `antislop-copywriting` for all visible text, `antislop-ui` and `antislop-layoutmobile` for the section, `vercel-react-best-practices` for the server and client split, `security-and-hardening` for the Discord write path. Review with `web-design-guidelines` and `code-review-and-quality`. Do NOT use `ui-ux-pro-max`, `impeccable`, `reverse-engineer-anything`.

## Goal

A "What's Next?" section on the homepage, above the footer, that tells visitors where the site is heading and gives them an easy way to show support. Every other public page gets a wide "What's Next" button that leads to that section. Support, rim requests, and feedback all land in the owner's Discord. Nothing is stored in the database.

## Decisions

| # | Decision |
| --- | --- |
| N1 | The section lives on `/` only, directly above the footer, with `id="whats-next"` and a `scroll-margin-top` so the floating nav never covers the heading. On `/catalog`, `/rims/[slug]`, and `/categories` a wide button "What's Next" sits above the footer and is a plain link to `/#whats-next` (no JS, no state). One small shared component, placed in each page (not inside `Footer`, because `Footer` is also used by `/`). On `/`, the section goes after the closing block and right before the footer. |
| N2 | Copy is English first. Each short text gets one small muted Indonesian line below it. These strings are hardcoded in the section's component file on purpose (Stage 7e is not done). Listed as an intentional exception; they move into the dictionaries if 7e is built later. |
| N3 | Roadmap: four static cards from one config array in the component: Public accounts, Favorite rims, Submit your own rim, Revamped admin. Each has a one-line benefit for visitors and the status label "Exploring". No dates, no promises, no technical wording. |
| N4 | Support block: an intro line "If you like this site and want me to keep going," with a small Indonesian line, then a button "Yes, keep going". Pressing it opens an Animate UI Dialog (Radix) titled "Tell me what you think" with the optional text field label "What do you think will help us grow? It's fine if it's empty.", a choice of what the visitor is sharing (Name / Discord username / Roblox username, default Name; the server accepts only those values) and one optional field whose label follows the choice, a hidden honeypot, and a Send button. Esc, the close button, or the overlay closes it and focus returns to the trigger. Anonymous: no account, no required field. After sending, the dialog closes, the button becomes "Thanks!" and stays that way on that browser (`localStorage`, every access in try/catch; the page works without it). Returned errors keep the dialog open with typed input preserved. No public counter, no vote totals. Updated in Stage 7j. |
| N5 | FAQ with an Animate UI Accordion (Radix, single collapsible) instead of native `<details>`; keyboard operable with visible focus, and the rim request form stays mounted when its entry is collapsed. Entries: "Can I request a rim?", "Can you add a rim I found on Roblox?", "Where can I send feedback?". The answer to the second one says rims made by other people are not added automatically and need a conversation with the asset's owner first; the visitor can send it through the rim request form above (Asset ID and an optional Roblox username), and we will look into it. The third answer simply points to the feedback form at the bottom of the page (it already exists in the footer); no new feedback code and no change to `FeedbackForm.tsx` or `/api/feedback`. Updated in Stage 7j. |
| N6 | Rim request: a short inline form inside the first FAQ entry (description, optional reference link, optional Asset ID, optional Roblox username, up to 20 characters after stripping a leading "@"). The Asset ID is only discussion material and is NEVER published or imported automatically. O1 is decided: the inline form is built. |
| N7 | Discord, server side only. Three channels: `#support`, `#rim-requests`, `#feedback`. Env vars follow the existing naming pattern: `DISCORD_SUPPORT_WEBHOOK_URL` and `DISCORD_REQUESTS_WEBHOOK_URL` (new). Feedback already exists (Footer `FeedbackForm` to `/api/feedback`, env var `DISCORD_FEEDBACK_WEBHOOK_URL`) and is reused untouched; no new feedback webhook. No `NEXT_PUBLIC_` prefix on any webhook. The new server-only Discord helper lives in its own file (for example `src/lib/discord/webhook.ts`) and does not refactor the existing feedback route. The URLs are never logged, never returned to the client, never put in the repo. |
| N8 | Every webhook call sends `allowed_mentions: { parse: [] }` so visitor text can never ping anyone. Visitor text goes into an embed field, never into the message content, and is truncated to the Discord limits. |
| N9 | Anti-spam (starting set, no new dependency): server-side length limits (comment 500, name 40, description 500, link 200, Asset ID digits only up to 20, Roblox username 20 after stripping a leading "@"), a hidden honeypot field (a filled honeypot returns success without sending), and a cooldown per browser (`localStorage` timestamp, 60 seconds) plus a small server-side check where it is cheap. No claim of real rate limiting; Cloudflare Turnstile is the next step if spam starts. |
| N10 | Errors are returned values, not thrown (`useActionState`), so production does not redact them and typed input is kept. If the webhook is missing or Discord fails, the visitor sees a short friendly message instead. The failure is never silent and never shows internals. |
| N12 | This is the first public write. No database, RLS, or schema changes. The public actions import no admin code, no `requireAdmin`, no `src/lib/auth`, no `src/lib/roblox`, never read cookies, and never use the secret key. `/` and `/catalog` stay statically generated. |
| N13 | Tone: casual and honest, no startup talk. No made-up numbers, no fake social proof. |
| N14 | Stage 7j polish (branch `stage-7j-whats-next-polish`): roadmap cards keep the same four items, "Exploring" status, and Indonesian lines, with a small ordinal index (01 to 04, not a metric), body hierarchy, and a separated status footer; no dates, no fake numbers, no stripes behind text, 7c tokens only. Animate UI motion is allowed only for the FAQ accordion and the support dialog with its overlay, and switches to instant transitions under `prefers-reduced-motion`; all other motion keeps the 150ms color and border rule. The `radix-ui` dependency was added (owner-approved) for the Animate UI primitives. |

## Open decisions (owner confirms)

| # | Question | Default if not answered |
| --- | --- | --- |
| O1 | Inline rim request form in the FAQ, or only "join our Discord and tell us"? | DECIDED: inline form (N6). |
| O2 | Is there already a feedback webhook or form in the code? | DECIDED (Step 0): yes, reused as is (see N7). |

## Owner prerequisites (before the agent starts)

- Discord server and the three channels exist.
- Webhooks created for `#support` and `#rim-requests`, pasted into `.env.local` only as `DISCORD_SUPPORT_WEBHOOK_URL` and `DISCORD_REQUESTS_WEBHOOK_URL`. The feedback webhook already exists. Vercel environment variables are added later, before deploying this branch (see owner steps).
- Never paste a webhook URL into the chat, the repo, or a screenshot.

## Step 0 (inventory, no code changes): DONE

Result: the homepage order is nav, hero, rim name strip, fresh arrivals, gallery, closing block, footer. `Footer` (used by `/`, `/catalog`, `/rims/[slug]`, `/categories`) already contains `FeedbackForm`, which posts to `/api/feedback` and uses `DISCORD_FEEDBACK_WEBHOOK_URL`. There is no shared config file; constants live in `src/lib/`. Original checklist for reference:

Report: the current homepage section order, the footer and nav components, any existing feedback link, form, or webhook code and which env var it uses. The owner confirms O1 and O2 before Task 1.

## Tasks (one per session, commit after each working step)

1. Section and navigation: the `#whats-next` section on `/` with heading, one casual intro line (plus Indonesian line), the four roadmap cards, the anchor offset, and the wide "What's Next" button on `/catalog`, `/rims/[slug]`, and `/categories`. Static only, no forms yet. Both themes, 360px.
2. Support: the "I support you!" block, its client component, the server action, a small shared Discord helper (server only, `allowed_mentions`, truncation), honeypot, cooldown, and the locked "Thanks!" state. Returned error values with `useActionState`.
3. FAQ and rim request: the three `<details>` entries, the inline request form (if O1 says yes) with its own server action and the `#rim-requests` webhook, and the feedback entry.
4. Hardening and mobile pass: missing-env behavior, Discord-down behavior, long input, special characters and fake `@everyone` text, double submit, `localStorage` blocked, keyboard, reduced motion, 360px and 1400px in both themes.
5. Final review (report only): acceptance checks, greps, security review of the write path, review skills. Report findings, do not fix.

## Rules

- Minimal diff. Edit existing files; never rewrite one from scratch. No extra abstractions beyond one Discord helper.
- Colors only through CSS variables from 7c. No stripes behind text. Motion: only 150ms color and border transitions; respect reduced motion (Stage 7j exception in N14).
- Never log webhook URLs or visitor text. Never display secrets.
- Do not touch admin code, existing server actions, the existing `/api/feedback` route, `FeedbackForm.tsx`, `proxy.ts`, `supabase/`, or env files. The owner manages env values.
- No new dependencies (Stage 7j exception in N14: `radix-ui` approved for Animate UI primitives).
- If something is unclear, stop and ask. Do not invent a visual style or extra features.

## Out of scope

Public accounts, favorites, visitor uploads, moderation, counters, polls, vote totals, a database table for support or requests, notification emails, a Discord bot, Turnstile or real rate limiting, translation of the rest of the site (7e), SEO changes (Stage 8).

## Acceptance criteria

1. `/` shows the section above the footer with the four roadmap cards, the support block, and the FAQ. With 0 published rims the homepage still renders.
2. `/catalog`, `/rims/<slug>`, and `/categories` show the wide "What's Next" button above the footer; it lands on the section with the heading fully visible below the floating nav.
3. The support block shows "If you like this site and want me to keep going," with a small Indonesian line and the button "Yes, keep going". Pressing it opens the optional fields in a dialog; sending with both empty works; a message arrives in `#support` as an embed; the dialog closes, the button then shows "Thanks!" and stays locked after reload; with `localStorage` blocked the page still works. Esc, the close button, and overlay click close the dialog and return focus to the trigger.
4. A request sent from the FAQ arrives in `#rim-requests`. A filled honeypot sends nothing and shows no error. An Asset ID with letters is rejected with a clear message.
5. Text like `@everyone` or `@here` in any field does not ping anyone (`allowed_mentions`), and over-length input is rejected or truncated with a clear message.
6. With a webhook env var removed, the visitor sees the friendly fallback; the page does not crash and no secret or stack trace is shown.
7. Webhook URLs appear only in env files and in server-only code: `grep -rn "discord.com/api/webhooks" src` returns nothing, no webhook env var has a `NEXT_PUBLIC_` prefix, and no webhook value is present in the client bundle.
8. `/` and `/catalog` are still static in the build route table. No `cookies()` or `headers()` call in public code. No public file imports admin code, `src/lib/auth`, or `src/lib/roblox`.
9. Both themes and 360 / 768 / 1100 / 1400px: no horizontal scroll, no clipped text, readable Indonesian lines.
10. Keyboard only: roadmap cards (if interactive), support button and fields, FAQ entries, request form, and the "What's Next" button are reachable and operable with visible focus.
11. `grep -rnE "#[0-9a-fA-F]{3,8}" src/components src/app` hits only the global CSS file. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing.
12. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff, especially the Discord helper and the two server actions. Check `allowed_mentions`, the missing-env path, and that nothing under `supabase/`, admin code, or env files changed.
2. Test locally in a private window: support with and without text, a rim request, an `@everyone` test, and a wrong Asset ID. Check that the messages look right in Discord.
3. Before deploying: add `DISCORD_SUPPORT_WEBHOOK_URL` and `DISCORD_REQUESTS_WEBHOOK_URL` in Vercel (the feedback one is already there), Settings, Environment Variables, then redeploy and repeat the test on the live site. If a webhook ever leaks, delete it in Discord and create a new one.
4. Check on your phone, both themes.
5. `git diff --stat main...HEAD`, then merge.

## If in doubt

Stop and ask. Do not guess.
