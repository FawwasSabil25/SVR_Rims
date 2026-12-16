-- Verification checks for the CDID Rim Showcase schema.
-- Every check runs in its own transaction and rolls back.
-- Expected results are written above each check and as PASS/FAIL notices.

-- 1. anon sees only published rims (expected: PASS, 1 of the 2 test rims visible; independent of existing rims)
begin;
insert into public.rims (slug, name, asset_id, status) values
  ('verify-only-draft', 'Verify Draft', '1', 'draft'),
  ('verify-only-published', 'Verify Published', '2', 'published');
set local role anon;
do $$
declare
  n int;
begin
  select count(*) into n from public.rims
  where slug in ('verify-only-draft', 'verify-only-published');
  if n = 1 then
    raise notice 'PASS 1. anon sees only published rims (1 of 2 test rims)';
  else
    raise notice 'FAIL 1. anon sees only published rims (expected 1 test rim, got %)', n;
  end if;
end $$;
reset role;
rollback;

-- 2. anon cannot insert a brand (expected: PASS, blocked by RLS)
begin;
set local role anon;
do $$
begin
  begin
    insert into public.brands (name) values ('Verify Anon Brand');
    raise notice 'FAIL 2. anon insert brand (was allowed)';
  exception when others then
    raise notice 'PASS 2. anon insert brand blocked (%)', sqlerrm;
  end;
end $$;
reset role;
rollback;

-- 3. authenticated non-admin cannot insert a rim (expected: PASS, blocked by RLS)
begin;
set local role authenticated;
do $$
begin
  begin
    insert into public.rims (slug, name, asset_id) values ('verify-x', 'X', '3');
    raise notice 'FAIL 3. non-admin insert rim (was allowed)';
  exception when others then
    raise notice 'PASS 3. non-admin insert rim blocked (%)', sqlerrm;
  end;
end $$;
reset role;
rollback;

-- 4. anon can read colors (expected: PASS, count >= 17; expected 17 right after seed)
begin;
set local role anon;
do $$
declare
  n int;
begin
  select count(*) into n from public.colors;
  if n >= 17 then
    raise notice 'PASS 4. anon reads colors (count = % >= 17)', n;
  else
    raise notice 'FAIL 4. anon reads colors (expected >= 17, got %)', n;
  end if;
end $$;
reset role;
rollback;

-- 5. anon cannot see admins (expected: PASS, 0 rows or permission denied)
begin;
set local role anon;
do $$
declare
  n int;
begin
  begin
    select count(*) into n from public.admins;
    if n = 0 then
      raise notice 'PASS 5. anon sees 0 admins';
    else
      raise notice 'FAIL 5. anon sees admins (count = %)', n;
    end if;
  exception when others then
    raise notice 'PASS 5. anon select admins blocked (%)', sqlerrm;
  end;
end $$;
reset role;
rollback;

-- 6. rim asset_id must be digits only (expected: PASS, check violation)
begin;
do $$
begin
  begin
    insert into public.rims (slug, name, asset_id) values ('verify-abc', 'ABC', 'abc');
    raise notice 'FAIL 6. bad asset_id (was allowed)';
  exception
    when check_violation then
      raise notice 'PASS 6. bad asset_id rejected (check violation)';
    when others then
      raise notice 'FAIL 6. bad asset_id unexpected error (%)', sqlerrm;
  end;
end $$;
rollback;

-- 7. rim slug must match the slug format (expected: PASS, check violation)
begin;
do $$
begin
  begin
    insert into public.rims (slug, name, asset_id) values ('Bad Slug', 'Bad', '4');
    raise notice 'FAIL 7. bad rim slug (was allowed)';
  exception
    when check_violation then
      raise notice 'PASS 7. bad rim slug rejected (check violation)';
    when others then
      raise notice 'FAIL 7. bad rim slug unexpected error (%)', sqlerrm;
  end;
end $$;
rollback;

-- 8. cannot delete a color referenced by a rim (expected: PASS, foreign key violation)
begin;
do $$
declare
  cid uuid;
begin
  insert into public.rims (slug, name, asset_id) values ('verify-color-use', 'Verify Color Use', '5');
  select id into cid from public.colors limit 1;
  update public.rims set color_id = cid where slug = 'verify-color-use';
  begin
    delete from public.colors where id = cid;
    raise notice 'FAIL 8. delete color in use (was allowed)';
  exception
    when foreign_key_violation then
      raise notice 'PASS 8. delete color in use rejected (fk violation)';
    when others then
      raise notice 'FAIL 8. delete color in use unexpected error (%)', sqlerrm;
  end;
end $$;
rollback;

-- 9. anon cannot insert a category (expected: PASS, blocked by RLS)
begin;
set local role anon;
do $$
begin
  begin
    insert into public.categories (name, slug) values ('Verify Anon Category', 'verify-anon-category');
    raise notice 'FAIL 9. anon insert category (was allowed)';
  exception when others then
    raise notice 'PASS 9. anon insert category blocked (%)', sqlerrm;
  end;
end $$;
reset role;
rollback;

-- 10. anon cannot update a category (expected: PASS, unchanged)
begin;
insert into public.categories (name, slug) values ('Verify Category', 'verify-category');
set local role anon;
do $$
declare
  changed boolean;
begin
  begin
    update public.categories set description = 'changed by anon' where slug = 'verify-category';
  exception when others then
    raise notice 'anon update category blocked (%)', sqlerrm;
  end;
  select exists (
    select 1 from public.categories
    where slug = 'verify-category' and description = 'changed by anon'
  ) into changed;
  if changed then
    raise notice 'FAIL 10. anon update category (was allowed)';
  else
    raise notice 'PASS 10. anon update category blocked (row unchanged)';
  end if;
end $$;
reset role;
rollback;

-- 11. authenticated non-admin cannot insert a category (expected: PASS, blocked by RLS)
begin;
set local role authenticated;
do $$
begin
  begin
    insert into public.categories (name, slug) values ('Verify Authed Category', 'verify-authed-category');
    raise notice 'FAIL 11. non-admin insert category (was allowed)';
  exception when others then
    raise notice 'PASS 11. non-admin insert category blocked (%)', sqlerrm;
  end;
end $$;
reset role;
rollback;

-- 12. anon can read categories, brands, colors, finishes (expected: PASS, >= 10 / 75 / 17 / 11; exact counts right after seed are 10 / 75 / 17 / 11)
begin;
set local role anon;
do $$
declare
  n_categories int;
  n_brands int;
  n_colors int;
  n_finishes int;
begin
  select count(*) into n_categories from public.categories;
  select count(*) into n_brands from public.brands;
  select count(*) into n_colors from public.colors;
  select count(*) into n_finishes from public.finishes;
  if n_categories >= 10 and n_brands >= 75 and n_colors >= 17 and n_finishes >= 11 then
    raise notice 'PASS 12. anon reads master tables (categories=%, brands=%, colors=%, finishes=%)',
      n_categories, n_brands, n_colors, n_finishes;
  else
    raise notice 'FAIL 12. anon reads master tables (expected >= 10/75/17/11, got %/%/%/%)',
      n_categories, n_brands, n_colors, n_finishes;
  end if;
end $$;
reset role;
rollback;

-- 13. deleting a category referenced by a rim fails with foreign key violation (expected: PASS)
begin;
do $$
declare
  rid uuid;
  cid uuid;
begin
  insert into public.rims (slug, name, asset_id) values ('verify-category-use', 'Verify Category Use', '6')
    returning id into rid;
  insert into public.categories (name, slug) values ('Verify Used Category', 'verify-used-category')
    returning id into cid;
  insert into public.rim_categories (rim_id, category_id) values (rid, cid);
  begin
    delete from public.categories where id = cid;
    raise notice 'FAIL 13. delete category in use (was allowed)';
  exception
    when foreign_key_violation then
      raise notice 'PASS 13. delete category in use rejected (fk violation)';
    when others then
      raise notice 'FAIL 13. delete category in use unexpected error (%)', sqlerrm;
  end;
end $$;
rollback;

-- 14. category description longer than 200 characters is rejected (expected: PASS, check violation)
begin;
do $$
begin
  begin
    insert into public.categories (name, slug, description)
    values ('Verify Long Desc', 'verify-long-desc', repeat('a', 201));
    raise notice 'FAIL 14. description over 200 chars (was allowed)';
  exception
    when check_violation then
      raise notice 'PASS 14. description over 200 chars rejected (check violation)';
    when others then
      raise notice 'FAIL 14. description over 200 chars unexpected error (%)', sqlerrm;
  end;
end $$;
rollback;

-- 15. anon cannot write to rim_categories (expected: PASS, blocked by RLS)
begin;
insert into public.rims (slug, name, asset_id, status) values ('verify-link-rim', 'Verify Link Rim', '7', 'published');
insert into public.categories (name, slug) values ('Verify Link Category', 'verify-link-category');
set local role anon;
do $$
begin
  begin
    insert into public.rim_categories (rim_id, category_id)
    select r.id, c.id from public.rims r, public.categories c
    where r.slug = 'verify-link-rim' and c.slug = 'verify-link-category';
    raise notice 'FAIL 15. anon insert rim_categories (was allowed)';
  exception when others then
    raise notice 'PASS 15. anon insert rim_categories blocked (%)', sqlerrm;
  end;
end $$;
reset role;
rollback;

-- 16. category name is case-insensitively unique: inserting 'street' when 'Street' exists fails (expected: PASS, unique violation; runs as postgres)
begin;
do $$
begin
  begin
    insert into public.categories (name, slug) values ('street', 'verify-street-lower');
    raise notice 'FAIL 16. duplicate category name differing only by case (was allowed)';
  exception
    when unique_violation then
      raise notice 'PASS 16. case-insensitive duplicate category name rejected (unique violation)';
    when others then
      raise notice 'FAIL 16. case-insensitive duplicate category name unexpected error (%)', sqlerrm;
  end;
end $$;
rollback;

-- 17. category slug must match the slug format (expected: PASS, check violation)
begin;
do $$
begin
  begin
    insert into public.categories (name, slug) values ('Verify Bad Slug', 'Bad Slug');
    raise notice 'FAIL 17. bad category slug (was allowed)';
  exception
    when check_violation then
      raise notice 'PASS 17. bad category slug rejected (check violation)';
    when others then
      raise notice 'FAIL 17. bad category slug unexpected error (%)', sqlerrm;
  end;
end $$;
rollback;

-- 18. category slug is unique: inserting a second category with an existing slug fails (expected: PASS, unique violation)
begin;
do $$
begin
  begin
    insert into public.categories (name, slug) values ('Verify Slug Duplicate', 'street');
    raise notice 'FAIL 18. duplicate category slug (was allowed)';
  exception
    when unique_violation then
      raise notice 'PASS 18. duplicate category slug rejected (unique violation)';
    when others then
      raise notice 'FAIL 18. duplicate category slug unexpected error (%)', sqlerrm;
  end;
end $$;
rollback;

-- 19. rim_categories read visibility: anon and authenticated non-admin see only the published rim's link (expected: PASS, count = 1 each)
begin;
insert into public.rims (slug, name, asset_id, status) values
  ('verify-vis-published', 'Verify Visibility Published', '21', 'published'),
  ('verify-vis-draft', 'Verify Visibility Draft', '22', 'draft');
insert into public.categories (name, slug) values
  ('Verify Visibility Category', 'verify-visibility-category');
insert into public.rim_categories (rim_id, category_id)
select r.id, c.id
from public.rims r, public.categories c
where r.slug in ('verify-vis-published', 'verify-vis-draft')
  and c.slug = 'verify-visibility-category';
set local role anon;
do $$
declare
  n int;
begin
  select count(*) into n
  from public.rim_categories
  where category_id = (
    select id from public.categories where slug = 'verify-visibility-category'
  );
  if n = 1 then
    raise notice 'PASS 19. anon sees only published rim_categories link (count = 1)';
  else
    raise notice 'FAIL 19. anon rim_categories links (expected 1, got %)', n;
  end if;
end $$;
reset role;
set local role authenticated;
do $$
declare
  n int;
begin
  select count(*) into n
  from public.rim_categories
  where category_id = (
    select id from public.categories where slug = 'verify-visibility-category'
  );
  if n = 1 then
    raise notice 'PASS 19. authenticated non-admin sees only published rim_categories link (count = 1)';
  else
    raise notice 'FAIL 19. authenticated non-admin rim_categories links (expected 1, got %)', n;
  end if;
end $$;
reset role;
rollback;

-- 20. deleting a rim cascades to rim_categories (expected: PASS, 0 links left; runs as postgres)
begin;
do $$
declare
  rid uuid;
  cid uuid;
  n int;
begin
  insert into public.rims (slug, name, asset_id) values ('verify-cascade-rim', 'Verify Cascade Rim', '23')
    returning id into rid;
  insert into public.categories (name, slug) values ('Verify Cascade Category', 'verify-cascade-category')
    returning id into cid;
  insert into public.rim_categories (rim_id, category_id) values (rid, cid);
  delete from public.rims where id = rid;
  select count(*) into n from public.rim_categories where rim_id = rid;
  if n = 0 then
    raise notice 'PASS 20. deleting rim cascaded to rim_categories (0 links left)';
  else
    raise notice 'FAIL 20. rim_categories links left after rim delete (count = %)', n;
  end if;
end $$;
rollback;

-- 21. deleting a category no rim uses succeeds (expected: PASS, 0 rows left; runs as postgres)
begin;
do $$
declare
  cid uuid;
  n int;
begin
  insert into public.categories (name, slug) values ('Verify Unused Category', 'verify-unused-category')
    returning id into cid;
  begin
    delete from public.categories where id = cid;
  exception when others then
    raise notice 'FAIL 21. delete unused category failed (%)', sqlerrm;
    return;
  end;
  select count(*) into n from public.categories where id = cid;
  if n = 0 then
    raise notice 'PASS 21. unused category deleted';
  else
    raise notice 'FAIL 21. unused category still exists (count = %)', n;
  end if;
end $$;
rollback;

-- 22. inserting a rim with lugs_pattern = 'any' succeeds (expected: PASS)
begin;
do $$
begin
  begin
    insert into public.rims (slug, name, asset_id, lugs_pattern)
    values ('verify-any-lugs', 'Verify Any Lugs', '24', 'any');
    raise notice 'PASS 22. rim with lugs_pattern = any inserted';
  exception when others then
    raise notice 'FAIL 22. rim with lugs_pattern = any rejected (%)', sqlerrm;
  end;
end $$;
rollback;

-- 23. creator_name is nullable and accepts text (expected: PASS, null on insert then updated)
begin;
do $$
declare
  v_name text;
begin
  insert into public.rims (slug, name, asset_id)
  values ('verify-creator-name', 'Verify Creator Name', '25')
    returning creator_name into v_name;
  if v_name is not null then
    raise notice 'FAIL 23. creator_name was not null on insert (got %)', v_name;
    return;
  end if;
  update public.rims set creator_name = 'Studio Verify' where slug = 'verify-creator-name'
    returning creator_name into v_name;
  if v_name = 'Studio Verify' then
    raise notice 'PASS 23. creator_name nullable on insert and accepts text';
  else
    raise notice 'FAIL 23. creator_name update failed (got %)', v_name;
  end if;
end $$;
rollback;

-- 24. seeded category Kalcer has slug kalcer (expected: PASS)
begin;
do $$
declare
  n int;
begin
  select count(*) into n from public.categories
  where name = 'Kalcer' and slug = 'kalcer';
  if n = 1 then
    raise notice 'PASS 24. seeded category Kalcer has slug kalcer';
  else
    raise notice 'FAIL 24. seeded category Kalcer slug mismatch (matching rows = %)', n;
  end if;
end $$;
rollback;
