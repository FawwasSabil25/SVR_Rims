# AGENTS.md

## Project
CDID Rim Showcase: public rim catalog + owner-only admin.
Source of truth: docs/PRD.md (and docs/SRS.md once it exists).

## Stack
Next.js (App Router, TypeScript), Tailwind CSS, Supabase (Postgres + Auth + Storage),
deployed on Vercel.

## Commands
- npm run dev
- npm run lint
- npm run typecheck
- npm run build

## Rules
- Work only on the current stage spec in docs/stages/. Do not implement features from other stages.
- Ask before adding any new dependency.
- All Supabase Storage access goes through `src/lib/storage/`.
- Never expose SUPABASE_SECRET_KEY to client code. Never put secrets in NEXT_PUBLIC_ variables. Never commit .env files.
- Every table needs RLS enabled. Public may read only Published rims; only the owner may write.
- Schema changes go through migration files, never edited ad hoc.
- Do not copy code, text, or assets from reference sites (see PRD section 6.4).
- If a requirement is ambiguous or missing, stop and ask. Do not guess.

## Definition of done (every stage)
lint, typecheck, and build pass; acceptance criteria in the stage spec are met;
summarize what changed and what to test manually.

## Skills
Use skills only when the stage spec names them or the owner asks. Do not apply design skills to backend stages. If a skill conflicts with PRD, SRS, or the stage spec, the spec wins.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Scope discipline
- Do the minimum the stage spec asks for. No extra files, abstractions, helpers, or features.
- Do not refactor or modify files from earlier stages unless the spec explicitly says so.
- The plan must list exact file paths. Pages for admin always go inside src/app/admin/(protected)/.
- Do not claim something is done or already correct without showing evidence (the relevant lines or command output).
- If you notice a problem outside the stage scope, report it; do not fix it.
- Never read .env* files.