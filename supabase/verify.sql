do $$
declare
  res text := '';
  n int;
  cid uuid;
begin
  -- setup as postgres (rolled back at the end)
  insert into public.rims (slug, name, asset_id, status) values ('verify-draft', 'Verify Draft', '1', 'draft');
  insert into public.rims (slug, name, asset_id, status) values ('verify-published', 'Verify Published', '2', 'published');

  -- 1. anon sees only published rims
  set local role anon;
  select count(*) into n from public.rims where slug like 'verify-%';
  res := res || format(E'1. anon sees rims (expect 1): %s\n', n);

  -- 2. anon cannot insert brands
  begin
    insert into public.brands (name) values ('x');
    res := res || E'2. anon insert brand: FAIL (was allowed)\n';
  exception when others then
    res := res || E'2. anon insert brand: ok (blocked)\n';
  end;

  -- 3. authenticated non-admin cannot insert rims
  set local role authenticated;
  begin
    insert into public.rims (slug, name, asset_id) values ('verify-x', 'X', '3');
    res := res || E'3. non-admin insert rim: FAIL (was allowed)\n';
  exception when others then
    res := res || E'3. non-admin insert rim: ok (blocked)\n';
  end;

  -- 4. anon can read colors (expect 9 after seed)
  set local role anon;
  select count(*) into n from public.colors;
  res := res || format(E'4. anon reads colors (expect 9): %s\n', n);

  -- 5. anon cannot see admins (0 rows or permission denied are both fine)
  begin
    select count(*) into n from public.admins;
    res := res || format(E'5. anon sees admins (expect 0): %s\n', n);
  exception when others then
    res := res || E'5. anon sees admins: ok (permission denied)\n';
  end;

  reset role;

  -- 6. asset_id must be digits only
  begin
    insert into public.rims (slug, name, asset_id) values ('verify-abc', 'ABC', 'abc');
    res := res || E'6. bad asset_id: FAIL (was allowed)\n';
  exception when check_violation then
    res := res || E'6. bad asset_id: ok (check violation)\n';
  end;

  -- 7. slug format check
  begin
    insert into public.rims (slug, name, asset_id) values ('Bad Slug', 'Bad', '4');
    res := res || E'7. bad slug: FAIL (was allowed)\n';
  exception when check_violation then
    res := res || E'7. bad slug: ok (check violation)\n';
  end;

  -- 8. cannot delete a color that is in use
  select id into cid from public.colors limit 1;
  update public.rims set color_id = cid where slug = 'verify-draft';
  begin
    delete from public.colors where id = cid;
    res := res || E'8. delete color in use: FAIL (was allowed)\n';
  exception when foreign_key_violation then
    res := res || E'8. delete color in use: ok (fk violation)\n';
  end;

  -- report + rollback everything
  raise exception E'VERIFY RESULTS (this error is expected, data rolled back):\n%', res;
end $$;