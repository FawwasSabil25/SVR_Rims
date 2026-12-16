-- Add 'any' to lugs_pattern: a rim that fits any lug pattern.
    alter type public.lugs_pattern add value if not exists 'any';
