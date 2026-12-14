insert into public.genres (id, name)
values
  ('classic', 'Классика / Мистика'),
  ('scifi', 'Фантастика'),
  ('psychology', 'Психология'),
  ('dystopia', 'Антиутопия'),
  ('drama', 'Драма / Фантастика'),
  ('detective', 'Детектив')
on conflict (id) do update
set name = excluded.name;
