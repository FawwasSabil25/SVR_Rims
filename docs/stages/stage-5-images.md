# Stage 5: Image upload and processing (Supabase Storage)

Branch: `stage-5-images` (branch from `main`, after Stage 4 is merged)
Read first: `AGENTS.md`, `docs/PRD.md` (sections 4.10, 7, 11), `docs/SRS.md` (all sections, especially the data model, RLS, decisions D5 to D8, and the Rim admin section).
Skills: `security-and-hardening` for the upload validation and storage policies, `performance-optimization` to sanity-check output sizes. `code-review-and-quality` before finishing. No design skills.

## Decisions for this stage (recorded here, update PRD and SRS accordingly)

| # | Decision |
| --- | --- |
| I1 | Storage is Supabase Storage for the MVP. Cloudflare R2 is a later migration option (PRD section 11 changes accordingly). All storage calls go through one module, `src/lib/storage/`, so migrating later means rewriting only that module. |
| I2 | The owner uploads ONE source image. The server produces two WebP files: a full preview and a thumbnail. The original is not stored (the owner keeps originals). |
| I3 | Sizes (starting values, adjustable after looking at real results): full preview max 1200 px on the longest side, quality 80. Thumbnail max 400 px on the longest side, quality 75. Never upscale. |
| I4 | Upload limit 2 MB. Allowed input: JPEG, PNG, WebP. |
| I5 | Bucket `rim-images`, public for reading (the catalog needs no login). Writes only by admins through storage policies that use `public.is_admin()`. The upload runs with the signed-in admin's client, never the secret key. |
| I6 | Object keys: `rims/<rim_id>/<random-uuid>-full.webp` and `rims/<rim_id>/<random-uuid>-thumb.webp`. A new random id per upload avoids stale caches. The database stores the keys in `rims.image_key` and `rims.thumb_key`, never full URLs. |

## Housekeeping first

1. In `AGENTS.md`, change the Stack line from Cloudflare R2 to Supabase Storage (R2 is a later option). Add one line to Rules: "All Supabase Storage access goes through src/lib/storage/."
2. In `docs/SRS.md`, update decision text that mentions R2 for the MVP. Add decisions I1 to I6.

## In scope

1. Dependency: add `sharp` (the only new dependency allowed). If installation fails on this machine, stop and report the error; do not try alternatives.
2. SQL file `supabase/migrations/0002_storage.sql` (the owner runs it in the Supabase SQL editor):
   - Create the bucket `rim-images` as public, with a 2 MB file size limit and allowed MIME types `image/webp` only (the server converts everything to WebP before upload).
   - Policies on `storage.objects` for this bucket: public read; insert and delete only when `public.is_admin()`.
   - Idempotent where possible (`on conflict do nothing`, `drop policy if exists` before `create policy`).
   Also create `supabase/verify-storage.sql` that follows the pattern of `supabase/verify.sql` (one DO block, each check catches its own error, report raised at the end so everything rolls back). Checks: anon cannot insert or delete objects in the bucket; a signed-in non-admin cannot insert; the bucket exists and is public.
3. `src/lib/storage/` module (the only place that talks to Supabase Storage): `getPublicUrl(key)` (built from `NEXT_PUBLIC_SUPABASE_URL`, no network call), `uploadObject(supabase, key, body, contentType)`, `removeObjects(supabase, keys)`.
4. `src/lib/images/process.ts` (no Supabase imports): `processRimImage(input: Buffer)` returns `{ full: Buffer, thumb: Buffer }` using sharp. Apply EXIF rotation (`rotate()`), resize with `fit: "inside"` and `withoutEnlargement: true`, convert to WebP, strip metadata. Set a sensible `limitInputPixels` (about 40 million) to avoid decompression bombs. Reject anything sharp cannot decode.
5. `src/lib/images/validate.ts` (pure): `validateImageFile(file)` checks that a file exists, size is above 0 and at most 2 MB, and the MIME type is JPEG, PNG, or WebP. The real check is that sharp can decode it.
6. Server actions: allow the form to carry an optional image file.
   - `createRim`: insert as draft, upload the processed images, set `image_key` and `thumb_key`, then apply `published` if it was requested and the image succeeded. If the upload fails after the insert, keep the rim as draft and show "Rim saved, but the image upload failed".
   - `updateRim`: if a new file is present, process and upload first, update the database with the new keys, then delete the old files best-effort (a failed delete must not fail the save). If the database update fails after uploading, delete the newly uploaded files. If no new file is sent, keep the existing keys.
   - `deleteRim`: read the keys, delete the row, then delete the files best-effort.
   - The publish rule (`canPublish`) now becomes satisfiable. Keep enforcing it on the server.
7. Next.js body size: server actions default to a 1 MB body limit. Raise it to 3 MB in `next.config.ts` (check the Next 16 docs for the exact option name). This is the only change allowed in `next.config.ts`.
8. `RimForm.tsx`: add a file input (accept JPEG, PNG, WebP), a current-thumbnail preview on the edit page, and a client-side size check with a clear message (the server check is the real one).
9. Rim list page: add a small thumbnail column using a plain `<img>` with `loading="lazy"` and fixed dimensions (add a short comment explaining why `next/image` is not used here).
10. Append an "Images (Stage 5)" section to `docs/SRS.md`.

## Rules

- `requireAdmin()` first in every action, using the client it returns. The secret key is never used.
- Validate the image on the server regardless of what the client says.
- Do not log file contents, keys that include user data, tokens, or secrets.
- Keep the change minimal: no extra files, abstractions, or features beyond this list.

## Out of scope (do not do)

- No Cloudflare R2, no CDN, no image transformation service.
- No cropping, editing, drag and drop, progress bars, multiple images per rim, or a "remove image" button.
- No public catalog pages (Stage 6).
- No changes to the database tables, enums, or existing RLS policies.
- No new dependencies besides `sharp`.

## Acceptance criteria

1. After the owner runs `0002_storage.sql`, the bucket `rim-images` exists and is public.
2. `verify-storage.sql` reports all checks as `ok`.
3. Uploading a real rim photo (JPEG or PNG, 300 KB to 1 MB) on the create form produces two WebP files in the bucket and stores both keys in the database. As a sanity check, the thumbnail should be far smaller than the full preview (target: roughly under 60 KB and under 300 KB; adjust quality if clearly off).
4. The edit page shows the current thumbnail. Replacing the image stores new files and removes the old ones.
5. Files over 2 MB, non-image files (for example a renamed `.txt`), and corrupted images are rejected with clear messages and leave the existing image untouched.
6. A rim with an image can be published and unpublished from the list and from the form. A rim without an image still cannot be published.
7. Deleting a rim removes its files from the bucket.
8. Photos taken sideways (EXIF rotation) come out correctly oriented.
9. The list page shows thumbnails and loads them lazily.
10. `grep -r "SUPABASE_SECRET_KEY" src` returns nothing, and no Supabase Storage call exists outside `src/lib/storage/`.
11. `npm run lint`, `npm run typecheck`, and `npm run build` pass.

## Owner steps after the agent finishes

1. Read `0002_storage.sql` carefully, especially the policies. Storage policies are easy to get subtly wrong.
2. Run `0002_storage.sql`, then `verify-storage.sql` in the Supabase SQL editor. Check the Storage page: bucket exists and is public.
3. Diff review: `requireAdmin()` first in every action, every storage call goes through `src/lib/storage/`, only `sharp` was added to `package.json`, and `next.config.ts` changed only for the body size limit.
4. Test criteria 3 to 9 in the browser with your real rim photos. Look at the thumbnails and full previews yourself: if they look too soft or too heavy, report it and the sizes and quality values get adjusted.
5. Merge only if all pass.

## If in doubt

Stop and ask. Do not guess.
