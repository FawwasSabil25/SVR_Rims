-- Colors (order: Silver, Black, White, Bronze, Gold, Blue, Red, Gunmetal, Other)
insert into public.colors (name, sort_order) values
  ('Silver', 0),
  ('Black', 1),
  ('White', 2),
  ('Bronze', 3),
  ('Gold', 4),
  ('Blue', 5),
  ('Red', 6),
  ('Gunmetal', 7),
  ('Other', 8)
on conflict (name) do nothing;

-- Finishes (order: Chrome, Polished, Matte, Glossy, Brushed, Satin, Anodized, Other)
insert into public.finishes (name, sort_order) values
  ('Chrome', 0),
  ('Polished', 1),
  ('Matte', 2),
  ('Glossy', 3),
  ('Brushed', 4),
  ('Satin', 5),
  ('Anodized', 6),
  ('Other', 7)
on conflict (name) do nothing;

-- Build tags (order: Track, Street, Offroad, Rally, Motorsport)
insert into public.tags (kind, name) values
  ('build', 'Track'),
  ('build', 'Street'),
  ('build', 'Offroad'),
  ('build', 'Rally'),
  ('build', 'Motorsport')
on conflict (kind, name) do nothing;

-- Style tags (order: OEM, Stance, VIP)
insert into public.tags (kind, name) values
  ('style', 'OEM'),
  ('style', 'Stance'),
  ('style', 'VIP')
on conflict (kind, name) do nothing;
