# Stage 7g: Roblox creator snapshot

- `supabase/migrations/0004_add_creator_name.sql`, `src/lib/supabase/types.ts`: nullable creator name. Owner backfills existing null rows once after verifying the shared name.
- `src/lib/roblox/assets.ts`, `src/lib/rims/actions.ts`: verify Creator.Name server-side at preview and on create, changed Asset ID or explicit refetch. Fail before writes if unavailable. Preserve the snapshot on ordinary edits and manual image replacements.
- `src/lib/rims/query.ts`, `src/app/admin/(protected)/rims/[id]/edit/page.tsx`, `src/app/admin/(protected)/rims/RimForm.tsx`: show saved and preview names.
- `src/lib/catalog/query.ts`, `src/components/catalog/RimCard.tsx`: show stored names when present. No public Roblox lookup.
