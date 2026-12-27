export const CREATE_CATEGORIES = `create table categories (
  id int generated always as identity primary key,
  name text not null unique
);`

export const CREATE_EXPENSES = `create table expenses (
  id int generated always as identity primary key,
  spent_on date not null,
  amount_cents int not null check (amount_cents > 0),
  note text,
  category_id int not null references categories (id)
);`

export const CREATE_TABLES = `${CREATE_CATEGORIES}\n${CREATE_EXPENSES}`

// Keep in step with examples/expense-tracker/part-1/seed.sql
export const SEED = `
insert into categories (name) values ('coffee'), ('transport'), ('food');
insert into expenses (spent_on, amount_cents, note, category_id) values
  ('2027-03-03', 3800, null, 1),
  ('2027-03-03', 1200, 'bus', 2),
  ('2027-03-04', 4200, 'Starbucks', 1),
  ('2027-03-05', 6500, 'lunch', 3),
  ('2027-03-08', 3600, null, 1),
  ('2027-03-09', 1150, 'train', 2),
  ('2027-03-13', 21800, 'groceries', 3),
  ('2027-04-01', 3800, null, 1);`

type ConstraintType = "p" | "u" | "f" | "c"

export const hasConstraint = (
  table: string,
  type: ConstraintType,
  column: string
) =>
  `exists (
    select 1 from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
    where c.conrelid = to_regclass('${table}')
      and c.contype = '${type}' and a.attname = '${column}'
  )`

export const isRequired = (table: string, column: string) =>
  `exists (
    select 1 from pg_attribute
    where attrelid = to_regclass('${table}')
      and attname = '${column}' and attnotnull
  )`

export const hasIndex = (table: string, index: string, column: string) =>
  `exists (
    select 1 from pg_index i
    join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
    where i.indexrelid = to_regclass('${index}')
      and i.indrelid = to_regclass('${table}')
      and a.attname = '${column}'
  )`
