# Supabase Setup Guide

Apply these SQL files in order using the [Supabase SQL Editor](https://app.supabase.com/project/_/sql):

1. **0001_init.sql** - Creates the database schema:
   - Enums (`lugs_pattern`, `rim_construction`, `rim_profile`, `rim_status`, `tag_kind`)
   - Tables (`admins`, `brands`, `colors`, `finishes`, `tags`, `rims`, `rim_tags`)
   - Indexes, triggers, and row-level security policies

2. **seed.sql** - Inserts initial master data:
   - Colors (Silver, Black, White, Bronze, Gold, Blue, Red, Gunmetal, Other)
   - Finishes (Chrome, Polished, Matte, Glossy, Brushed, Satin, Anodized, Other)
   - Build tags (Track, Street, Offroad, Rally, Motorsport)
   - Style tags (OEM, Stance, VIP)

3. **verify.sql** - Runs verification queries to confirm RLS policies work correctly.

After applying the files, check the [Table Editor](https://app.supabase.com/project/_/editor) to verify all tables have RLS enabled.

> **Note:** Your admin row in `public.admins` is added in Stage 2 after you create your user account.
