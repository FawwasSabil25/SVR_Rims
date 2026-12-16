-- Verification checks for the CDID Rim Showcase schema.
-- Every check runs in its own transaction and rolls back.
-- Expected results are written above each check and as PASS/FAIL notices.

-- 1. anon sees only published rims (expected: PASS, count = 1)
begin;
insert into public.rims (slug, name, asset_id, status) values
  ('verify-draft', 'Verify Draft', '1', 'draft'),
  ('verify-published', 'Verify Published', '2', 'published');
set local role anon;
do $$
declare
  n int;
begin
  select count(*) into n from public.rims where slug like 'verify-%';
  if n = 1 then
    raise notice 'PASS 1. anon sees only published rims (count = 1)';
  else
    raise notice 'FAIL 1. anon sees only published rims (expected 1, got %)', n;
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

-- 4. anon can read colors (expected: PASS, count = 17 after seed)
begin;
set local role anon;
do $$
declare
  n int;
begin
  select count(*) into n from public.colors;
  if n = 17 then
    raise notice 'PASS 4. anon reads colors (count = 17)';
  else
    raise notice 'FAIL 4. anon reads colors (expected 17, got %)', n;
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

-- 12. anon can read categories, brands, colors, finishes (expected: PASS, 10 / 50 / 17 / 11)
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
  if n_categories = 10 and n_brands = 50 and n_colors = 17 and n_finishes = 11 then
    raise notice 'PASS 12. anon reads master tables (categories=10, brands=50, colors=17, finishes=11)';
  else
    raise notice 'FAIL 12. anon reads master tables (expected 10/50/17/11, got %/%/%/%)',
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
