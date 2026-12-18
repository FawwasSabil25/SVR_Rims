# Stage 8 — Launch prep (SEO, sharing, performance, headers) + 8a Admin error handling

Status: **8 launch-prep = DONE and deployed** (commits 925ee3c, 4d1cbe4, 4b3f9a5, 7b18f20). **8a = pending** (branch `stage-8a-error-handling`).

## Goal

Make the public site ready to be shared in Discord servers and indexed by search engines, without changing features: correct metadata, share previews, sitemap/robots, caching, basic security headers. Then make admin failures show clean errors instead of crashing.

## Part A: Launch prep (done)

### Decisions
- Hosting: Vercel Hobby (Netlify Free as fallback).
- Site URL comes from `NEXT_PUBLIC_SITE_URL`, fallback `http://localhost:3000`.
- Public pages use only the publishable Supabase key and read no cookies (so ISR/static works).
- No new dependencies.

### Tasks
1. **Site URL helper**: one place that reads `NEXT_PUBLIC_SITE_URL` and builds absolute URLs.
2. **Root metadata** (`src/app/layout.tsx`): `metadataBase`, title template `%s | SVR Rims`, description, Open Graph and Twitter card using `/og/default.jpg` (1200x630).
3. **Per-rim metadata** on `/rims/[slug]`: `generateMetadata` (title, description, OG image from the rim photo) and `generateStaticParams` (72 prerendered paths), `revalidate = 60`.
4. **React `cache()`** on `getPublishedRims` so metadata and page share one query.
5. **`sitemap.ts`**: home, categories, catalog, every published rim.
6. **`robots.ts`**: allow public pages, disallow `/admin`, point to the sitemap.
7. **Storage caching**: `cacheControl: "31536000"` on uploads in `src/lib/storage/index.ts`.
8. **Security headers** in `next.config.ts`: 3 headers (e.g. `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`).

### Rules
- Never use `SUPABASE_SECRET_KEY` in `src` or on public pages.
- Never read or edit `.env*` files.
- Public code never imports admin code, `requireAdmin`, `src/lib/auth` or `src/lib/roblox`.
- No schema/RLS changes without asking.

### Acceptance criteria
- `/sitemap.xml` and `/robots.txt` return correct output with the real domain.
- Rim pages have unique titles and OG tags.
- Security headers visible in the response.
- `npm run build` passes, 72 rim paths prerendered.

### Owner steps (after deploy)
1. Set env vars on Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DISCORD_FEEDBACK_WEBHOOK_URL`, `NEXT_PUBLIC_SITE_URL`; redeploy.
2. Add `public/og/default.jpg` (1200x630, subject centered).
3. Test `/sitemap.xml`, `/robots.txt`, headers, Discord embed (append `?v=2` to bust cache).
4. Check published rim count (71 vs 72); unpublish test data.
5. Optional: home title `title: { absolute: "SVR Rims" }`.
6. Add favicons (`public/icons/icon-for-light.svg`, `icon-for-dark.svg`, `src/app/apple-icon.png`) and wire `icons.icon` with `prefers-color-scheme` media.

## Part B: 8a Admin error handling (pending)

### Goal
When an admin server action fails (DB error, validation, storage upload, Roblox lookup), the admin sees a clear message in the form. No crash, no raw stack, no secrets in logs.

### Decisions
- Error-as-value pattern: actions return `{ ok: false, error }` instead of throwing.
- Forms use `useActionState` to show the error.
- `redirect()` stays outside any try/catch.

### Tasks
1. Inventory every admin server action and how it fails today.
2. Wrap DB, storage and Roblox calls; return friendly error messages.
3. Show errors inline in each admin form (and keep entered values).
4. Add an admin `error.tsx` boundary for unexpected failures.
5. Keep `requireAdmin()` as the first call of every action (signIn/signOut are the documented exceptions).

### Rules
- Never log passwords, tokens, asset ids, user ids or emails.
- No new dependencies without owner approval.
- No schema/RLS changes without asking.

### Acceptance criteria
- Forcing a failure (bad input, offline DB, failed upload) shows an inline error, never a crash page.
- Successful flows behave exactly as before.
- Build and lint pass.

### Out of scope
Feedback rate limiting, analytics, cookie hardening (post-launch backlog).
