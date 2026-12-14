# Stage 5b: Roblox asset import (replaces manual image upload as the main path)

Branch: `stage-5b-roblox-import` (branch from `main`)
Read first: `AGENTS.md`, `docs/PRD.md` (sections 4.7, 4.11, 5, 7, 9), `docs/SRS.md` (decisions I1 to I6, D3, D5, D6, and the sections "Rim admin" and "Images").
Skills: `security-and-hardening` (this stage downloads files from an external URL), `vercel-react-best-practices`, `code-review-and-quality` before finishing. `debugging-and-error-recovery` only if something breaks. No design-polish skills; plain Tailwind in the admin form is enough.

## Goal

The owner types a Roblox Asset ID in the rim form, clicks "Fetch from Roblox", sees a preview of the thumbnail, and saves. The server then downloads the thumbnail itself and runs it through the EXISTING Stage 5 image pipeline (sharp, full + thumb WebP, bucket `rim-images`, keys in `image_key` and `thumb_key`). The catalog keeps serving images from our own storage, never from Roblox. Manual file upload stays as a fallback.

## Facts verified by the owner's spike (2026-12-14)

- `GET https://thumbnails.roblox.com/v1/assets?assetIds=<id>&size=700x700&format=Png&isCircular=false` works from a plain request with no cookie and no key.
- Response shape: `{ "data": [ { "targetId", "state", "imageUrl", "version" } ] }`.
- Sizes 420x420, 512x512, and 700x700 all worked. Use 700x700 (one constant in one place).
- `state` values seen so far: `Completed` and `Blocked`. The full list is NOT known.
- A `Blocked` asset still returned a downloadable image (a placeholder). It must never be stored as a rim image.
- `imageUrl` hosts seen: `tr.rbxcdn.com` and `t6.rbxcdn.com`. One download from `t6` returned HTTP 403 with an XML body, so download errors must be handled.
- `content-type` came back as `image/Png` (capital P). Compare case-insensitively, and trust magic bytes over the header.

## Decisions for this stage

| # | Decision |
| --- | --- |
| R1 | No schema, RLS, or migration changes. `image_key` and `thumb_key` stay as they are. Roblox is only a source of image bytes; nothing from Roblox is stored in the database. |
| R2 | The client only ever sends the Asset ID (digits only, 1 to 20 characters, same rule as D3). The server builds the Roblox URL itself. A URL from the client is never accepted or followed. |
| R3 | Continue only when `state === "Completed"`. Any other state, including unknown ones, stops the import with a clear message that includes the state. |
| R4 | Download guards: https only; host must exactly match the allowlist constant (starts with `tr.rbxcdn.com` and `t6.rbxcdn.com`); redirects are NOT followed (any 3xx is a failure); 10 second timeout; HTTP status must be 200; read the body as a stream and abort above 2 MB; magic bytes must be PNG, JPEG, or WebP; then the existing sharp pixel limit applies. Never loosen the host check to `endsWith` or `includes`. If a legitimate new host shows up, stop and ask the owner. |
| R5 | Preview flow: the preview action returns only `{ state, previewUrl }`. `previewUrl` is returned only for `Completed` and an allowed host, and is used only inside an admin `<img>`. On save the server fetches again by Asset ID and never trusts the preview URL. |
| R6 | If the owner picked a manual file, the file wins over the Roblox import. |
| R7 | If an import fails during save: on create, nothing is written (no row, no files); on update, the existing image stays untouched. The action returns an error and the form keeps what the owner typed. Replacing an image uploads the new files first and deletes the old ones only after that succeeds (as in Stage 5). |
| R8 | No API key and no new environment variable. If the agent thinks one is needed, stop and ask. |
| R9 | Roblox code lives in `src/lib/roblox/` and imports nothing from Supabase or `src/lib/auth`. Auth is checked by the server actions that call it. Public pages must never import `src/lib/roblox/`. |

## In scope

1. `src/lib/roblox/guards.ts`: pure functions with no network and no Supabase: `isAllowedImageHost(url)`, `sniffImageType(bytes)` (png, jpeg, webp, or null), and `ASSET_ID_PATTERN` reuse or import from `src/lib/rims/validate.ts` if it already exists there.
2. `src/lib/roblox/thumbnails.ts`: `fetchThumbnailInfo(assetId)` calling the endpoint above with a 10 second timeout, returning `{ state, imageUrl }` or a typed error. It must not throw on unknown shapes; it returns an error result.
3. `src/lib/roblox/download.ts`: `downloadThumbnail(imageUrl)` implementing every guard in R4 and returning bytes plus the sniffed type.
4. Server action `previewRobloxThumbnail(assetId)` (calls `requireAdmin()` first). Maps states to friendly messages: `Completed` ok; `Pending` ("not ready yet, try again later"); `Blocked` or `InReview` ("Roblox blocked or is reviewing this thumbnail"); anything else ("unknown state: X").
5. `createRim` and `updateRim`: when the form has `use_roblox_image` and no file, import via `src/lib/roblox/` and hand the bytes to the existing Stage 5 processing and upload functions (find them in `src/lib/storage/` and the existing actions; do not duplicate them). If they only accept a `File`, adapt minimally. If this needs a refactor, stop and ask.
6. `RimForm`: next to the Asset ID field add a "Fetch from Roblox" button, a small preview, and a status or error line. Keep the existing file input, relabelled as an alternative ("Or upload manually"). On edit, the same button acts as "Refetch from Roblox". Plain Tailwind.
7. Append a short "Roblox import (Stage 5b)" section to `docs/SRS.md`. Do NOT edit `docs/PRD.md` (the owner updates it separately).

## Tasks (one task per session, commit after each working step)

1. Guards: `guards.ts` with its pure functions. Evidence: show the functions and run a quick throwaway check in `/tmp` (not committed) that proves `fake-rbxcdn.com`, `tr.rbxcdn.com.evil.com`, and `http://tr.rbxcdn.com` are rejected and `https://tr.rbxcdn.com/x` is accepted.
2. Roblox client: `thumbnails.ts` and `download.ts`. Evidence: lint and typecheck; show the guard order in `download.ts`.
3. Preview action: `previewRobloxThumbnail` with `requireAdmin()` first and the state messages. Evidence: show the diff.
4. Form UI: button, preview, messages in `RimForm`. Evidence: owner tests the preview in the browser.
5. Wire into create and update with the R6 and R7 rules. Evidence: owner tests create, edit, and the failure cases.
6. SRS section, then final review with `security-and-hardening` and `code-review-and-quality`, and run all acceptance checks.

## Rules

- Every server action calls `requireAdmin()` first and uses the client it returns. Never use the secret key.
- Never accept a URL, host, or file path from the client for the Roblox fetch.
- All storage calls stay inside `src/lib/storage/`.
- Do not log asset ids, URLs of fetched images, user ids, emails, or tokens.
- Keep the change minimal: no extra abstractions or features beyond this list. Edit existing files minimally; never rewrite one from scratch.

## Out of scope (do not do)

- Fetching the asset name or any metadata (that needs an API key and was not tested). The owner still types the name.
- The Roblox Assets API, OAuth, API keys, or any new env var.
- Public user submissions, `owner_id`, moderation, bulk or automatic refresh, sync timestamps, extra columns.
- Storing or hotlinking Roblox image URLs; changing catalog or public pages.
- Schema, RLS, or migration changes. New dependencies. Changes to sharp sizes, quality, or limits.
- Retry loops or background jobs (the owner just clicks again).

## Acceptance criteria

1. Signed out, the rim form routes still redirect to `/admin/login`, and the preview action calls `requireAdmin()` first (reviewer checks the diff).
2. With a real rim Asset ID, "Fetch from Roblox" shows a thumbnail preview and no error.
3. Saving a new rim with the fetched image creates a Draft with `image_key` and `thumb_key` set, and two WebP files exist in the bucket under `rims/<rim_id>/` (keys per I6). The thumbnail shows in the admin list or edit page.
4. After publishing, `/` shows that rim with its thumbnail, and the Network tab shows the image coming from the Supabase storage host, not `rbxcdn.com`.
5. An Asset ID that returns `Blocked` (the owner has one from the spike) shows a clear message; on create nothing is saved (no row, no files).
6. An empty, non-digit, or over-long Asset ID is rejected before any network request. An ID that does not exist or has no thumbnail shows a friendly error.
7. Manual file upload still works, and when both a file and a fetch are present the file is used.
8. Editing an existing rim and refetching replaces the image; old files are deleted only after the new ones are stored; if Roblox fails, the existing image stays.
9. The reviewer confirms in the diff: exact host allowlist (no `endsWith` or `includes`), redirects not followed, 10 second timeout, streaming 2 MB cap, magic-byte check, no client-supplied URL, no cookies or credentials in `src/lib/roblox/`.
10. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing. No file in `src/lib/roblox/` imports from Supabase or `src/lib/auth`. No file under `src/app` outside `admin` imports from `src/lib/roblox`. No Supabase storage call exists outside `src/lib/storage/`.
11. `git status` shows only the planned files: nothing under `supabase/`, no `package.json` change.
12. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read the diff, especially `download.ts`, `guards.ts`, and the changes inside `createRim` and `updateRim`.
2. Test criteria 2 to 8 in the browser with your real rim IDs (use the known `Blocked` ID for criterion 5).
3. Run the grep checks from criterion 10 and `git diff --stat`, then merge.
4. After the merge, update `docs/PRD.md` to v0.4 (image sources, section 11 image flow, open decisions 6 and 7), then start entering the real collection.

## If in doubt

Stop and ask. Do not guess.
