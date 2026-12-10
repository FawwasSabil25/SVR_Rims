# Stage 2: Admin authentication and route protection

Branch: `stage-2-auth` (branch from `main` after Stage 1 is merged)
Read first: `AGENTS.md`, `docs/PRD.md` (sections 4.6 and 8), `docs/SRS.md`.
Skills: use `security-and-hardening` to review the finished work. Use `debugging-and-error-recovery` only if something fails.

## Goal

The owner can sign in and out. Everything under `/admin` is reachable only by a signed-in user who is listed in `public.admins`. Everyone else is redirected.

## Owner prerequisites (already done before the agent starts)

- Supabase Auth: public sign-ups disabled.
- One user created manually in the Supabase dashboard (email + password).
- That user's id inserted into `public.admins`.
- `.env.local` contains `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## In scope

1. Install `@supabase/supabase-js` and `@supabase/ssr` (these two dependencies are approved; nothing else).
2. Supabase clients in `src/lib/supabase/`: a browser client, a server client (cookie based), and the helper used by the request proxy to refresh the session. Use the publishable key only.
3. Request proxy (Next.js 16 uses `proxy.ts` where older versions used `middleware.ts`; check the installed version's docs): refresh the session cookie and redirect unauthenticated requests for `/admin/*` to `/admin/login`. This is a convenience layer, not the security boundary.
4. `/admin/login`: email + password form, server action for sign-in, clear error message on failure (no hint whether the email exists), redirect to `/admin` on success.
5. Sign-out server action, with a button in the admin layout.
6. `/admin` layout and a placeholder dashboard page. The layout must verify on the server: (a) `supabase.auth.getUser()` returns a user, and (b) that user exists in `public.admins`. If either fails, redirect to `/admin/login`. Do not rely on `getSession()` for authorization.
7. `/admin/*` pages send `noindex` (metadata robots).
8. Short "Auth" section appended to `docs/SRS.md` describing what was built.

## Out of scope (do not do)

- No sign-up page, no password reset, no OAuth, no magic links.
- No CRUD or admin features beyond the placeholder dashboard.
- Do not use or reference `SUPABASE_SECRET_KEY` anywhere in `src/`.
- No schema or RLS changes. If one seems needed, stop and ask.
- Do not edit `.env*` files.
- No custom rate limiting in this stage (Supabase Auth has its own limits; revisit at Stage 8).

## Rules

- Authorization is enforced on the server, in the layout and again inside every future admin server action. Hiding the URL or checking only in the proxy is not enough (PRD 4.6).
- Never put secrets in `NEXT_PUBLIC_` variables.
- Never log passwords, tokens, or full cookie values.

## Acceptance criteria

1. Visiting `/admin` while signed out redirects to `/admin/login`.
2. Signing in with the owner account reaches `/admin` and shows the placeholder dashboard.
3. Signing out returns to `/admin/login`, and `/admin` is blocked again.
4. A signed-in user who is NOT in `public.admins` cannot see `/admin` (redirected). The owner tests this with a second throwaway user, then deletes it.
5. Wrong password shows a generic error and does not reveal whether the email exists.
6. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing.
7. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff, especially the layout check and the sign-in action.
2. Run `npm run dev` and test criteria 1 to 5 in the browser (use a private window for the signed-out checks).
3. Merge only if all pass.

## If in doubt

Stop and ask. Do not guess.
