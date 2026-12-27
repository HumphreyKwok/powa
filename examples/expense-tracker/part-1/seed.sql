insert into categories (name) values ('coffee'), ('transport'), ('food');

insert into expenses (spent_on, amount_cents, note, category_id) values
  ('2027-03-03', 3800, null, 1),
  ('2027-03-03', 1200, 'bus', 2),
  ('2027-03-04', 4200, 'Starbucks', 1),
  ('2027-03-05', 6500, 'lunch', 3),
  ('2027-03-08', 3600, null, 1),
  ('2027-03-09', 1150, 'train', 2),
  ('2027-03-13', 21800, 'groceries', 3),
  ('2027-04-01', 3800, null, 1);
