-- MangaMirai — badge catalog (the only seed data; not user/market data)

insert into public.badges (key, name, description) values
  ('first_pick',   'First Pick',   'Made your first prediction.'),
  ('sharp_reader', 'Sharp Reader', 'Reached 70% accuracy over 10+ resolved predictions.'),
  ('arc_prophet',  'Arc Prophet',  'Correctly predicted 25 resolved markets.'),
  ('anime_oracle', 'Anime Oracle', 'Correctly predicted 10 anime-category markets.'),
  ('top_100',      'Top 100',      'Ranked in the top 100 of the leaderboard.'),
  ('founder',      'Founder',      'Early supporter of MangaMirai.')
on conflict (key) do nothing;
