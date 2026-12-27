import type { SqlExerciseData } from "@/lib/sql/types"

const NOTEBOOK = `
create table notebook (
  spent_on date not null,
  what text not null,
  amount_cents int not null
);
insert into notebook values
  ('2027-03-03', 'coffee', 3800),
  ('2027-03-03', 'bus', 1200),
  ('2027-03-04', 'Starbucks', 4200),
  ('2027-03-05', 'lunch', 6500),
  ('2027-03-08', 'Coffee', 3600),
  ('2027-03-09', 'train', 1150),
  ('2027-03-13', 'groceries', 21800),
  ('2027-04-01', 'coffee', 3800);`

const CREATE_CATEGORIES = `create table categories (
  id int generated always as identity primary key,
  name text not null unique
);`

const CREATE_EXPENSES = `create table expenses (
  id int generated always as identity primary key,
  spent_on date not null,
  amount_cents int not null check (amount_cents > 0),
  note text,
  category_id int not null references categories (id)
);`

// Keep in step with examples/expense-tracker/part-1/seed.sql
const SEED = `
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

// 200,000 rows over ten years. Postgres does some extra work the first time it
// reads new rows, so the last query gets that out of the way. It has to run after
// the commit, otherwise the reader's first measurement is twice as high.
const MANY_EXPENSES = `
begin;
insert into categories (name) values ('coffee'), ('transport'), ('food');
insert into expenses (spent_on, amount_cents, category_id)
select date '2017-01-01' + (i / 55), 100 + (i * 37) % 9000, 1 + i % 3
from generate_series(0, 199999) i;
analyze expenses;
commit;
select count(amount_cents) from expenses;`

type ConstraintType = "p" | "u" | "f" | "c"

const hasConstraint = (table: string, type: ConstraintType, column: string) =>
  `exists (
    select 1 from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
    where c.conrelid = to_regclass('${table}')
      and c.contype = '${type}' and a.attname = '${column}'
  )`

const isRequired = (table: string, column: string) =>
  `exists (
    select 1 from pg_attribute
    where attrelid = to_regclass('${table}')
      and attname = '${column}' and attnotnull
  )`

export const part1: SqlExerciseData[] = [
  {
    id: "reading-the-notebook",
    title: "Reading the notebook",
    setup: NOTEBOOK,
    starter: "select * from notebook;",
    tasks: [
      {
        prompt: "Read every line of the notebook.",
        hint: "The query is already in the box, all you have to do is run it. The star means every column.",
        answer: "select * from notebook;",
        check: { kind: "rows" },
      },
      {
        prompt:
          "List `what` you bought in March and its `amount_cents`, most expensive first.",
        hint: "Name the two columns after `select`, keep the March dates with `where`, then sort with `order by ... desc`.",
        answer: `select what, amount_cents
from notebook
where spent_on >= '2027-03-01' and spent_on < '2027-04-01'
order by amount_cents desc;`,
        check: { kind: "rows", ordered: true },
      },
      {
        prompt: "Add up what you spent on `coffee` in March.",
        hint: "`sum(amount_cents)` adds up a column. Use `where` to keep only the lines where `what` is 'coffee', and only the ones in March.",
        answer: `select sum(amount_cents)
from notebook
where what = 'coffee'
  and spent_on >= '2027-03-01' and spent_on < '2027-04-01';`,
        check: { kind: "rows" },
      },
    ],
  },
  {
    id: "designing-the-tables",
    title: "Designing the tables",
    setup: "",
    tasks: [
      {
        prompt:
          "Create a `categories` table with an `id` and a `name`. A name cannot be missing, and it cannot appear twice.",
        hint: "Two words after the type of `name` do the work: `not null` and `unique`.",
        answer: CREATE_CATEGORIES,
        check: {
          kind: "state",
          query: `select ${hasConstraint("categories", "p", "id")}
            and ${hasConstraint("categories", "u", "name")}
            and ${isRequired("categories", "name")}`,
        },
      },
      {
        prompt:
          "Create an `expenses` table with `id`, `spent_on`, `amount_cents`, `note` and `category_id`. Only the note is optional, the amount must be above zero, and the category must exist.",
        hint: "`check (amount_cents > 0)` guards the amount, `references categories (id)` guards the category.",
        answer: CREATE_EXPENSES,
        check: {
          kind: "state",
          query: `select ${hasConstraint("expenses", "p", "id")}
            and ${hasConstraint("expenses", "f", "category_id")}
            and ${hasConstraint("expenses", "c", "amount_cents")}
            and ${isRequired("expenses", "spent_on")}
            and ${isRequired("expenses", "amount_cents")}
            and ${isRequired("expenses", "category_id")}`,
        },
      },
      {
        prompt: "Add two categories, `coffee` first and then `transport`.",
        hint: "Leave the `id` out, the database hands out the numbers.",
        answer:
          "insert into categories (name) values ('coffee'), ('transport');",
        check: {
          kind: "state",
          query:
            "select count(*) = 2 from categories where name in ('coffee', 'transport')",
        },
      },
      {
        prompt: "Record 38.00 for coffee on 3 March 2027.",
        hint: "Amounts are in cents and dates are written '2027-03-03'. Run `select * from categories;` if you forgot the number of coffee.",
        answer: `insert into expenses (spent_on, amount_cents, category_id)
values ('2027-03-03', 3800, 1);`,
        check: {
          kind: "state",
          query: `select exists (
            select 1 from expenses e
            join categories c on c.id = e.category_id
            where c.name = 'coffee'
              and e.amount_cents = 3800 and e.spent_on = '2027-03-03'
          )`,
        },
      },
      {
        prompt:
          "Now try to break it. Record an expense in category `99`, which does not exist.",
        hint: "Take the last statement and change the category. An error is the right answer this time.",
        answer: `insert into expenses (spent_on, amount_cents, category_id)
values ('2027-03-05', 900, 99);`,
        check: { kind: "error", code: "23503" },
      },
    ],
  },
  {
    id: "asking-better-questions",
    title: "Asking better questions",
    setup: `${CREATE_CATEGORIES}\n${CREATE_EXPENSES}\n${SEED}`,
    starter: `select e.spent_on, c.name, e.amount_cents
from expenses e
join categories c on c.id = e.category_id;`,
    tasks: [
      {
        prompt:
          "Show the name of each category and its total, largest total first.",
        hint: "Keep the `join` from the box, select `c.name` and `sum(e.amount_cents)`, then `group by c.name`.",
        answer: `select c.name, sum(e.amount_cents)
from expenses e
join categories c on c.id = e.category_id
group by c.name
order by sum(e.amount_cents) desc;`,
        check: { kind: "rows", ordered: true },
      },
      {
        prompt:
          "Add up what you spent on `coffee` in March again, and compare it with the notebook.",
        hint: "Same `join`, one `sum`, and a `where` that checks both the name and the dates.",
        answer: `select sum(e.amount_cents)
from expenses e
join categories c on c.id = e.category_id
where c.name = 'coffee'
  and e.spent_on >= '2027-03-01' and e.spent_on < '2027-04-01';`,
        check: { kind: "rows" },
      },
      {
        prompt:
          "Show your three most expensive purchases: the date, the name of the category and the amount.",
        hint: "`limit 3` keeps the first three rows, so the sorting has to come before it.",
        answer: `select e.spent_on, c.name, e.amount_cents
from expenses e
join categories c on c.id = e.category_id
order by e.amount_cents desc
limit 3;`,
        check: { kind: "rows", ordered: true },
      },
    ],
  },
  {
    id: "measuring-the-trade-off",
    title: "Measuring the trade-off",
    setup: `${CREATE_CATEGORIES}\n${CREATE_EXPENSES}\n${MANY_EXPENSES}`,
    starter: "select * from expenses where spent_on = '2020-03-04';",
    tasks: [
      {
        prompt:
          "Put `explain (analyze, buffers)` in front of the query in the box, and write down the first number of buffers.",
        hint: "Everything goes in one statement, the word `select` comes right after the closing bracket.",
        answer: `explain (analyze, buffers)
select * from expenses where spent_on = '2020-03-04';`,
        check: {
          kind: "output",
          contains: ["Seq Scan on expenses", "Buffers:"],
        },
      },
      {
        prompt:
          "Add an index on `spent_on` and call it `expenses_spent_on_idx`.",
        hint: "`create index` takes a name, then `on`, the table, and the column in brackets.",
        answer: "create index expenses_spent_on_idx on expenses (spent_on);",
        check: {
          kind: "state",
          query: `select exists (
            select 1 from pg_index i
            join pg_attribute a
              on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
            where i.indexrelid = to_regclass('expenses_spent_on_idx')
              and i.indrelid = to_regclass('expenses')
              and a.attname = 'spent_on'
          )`,
        },
      },
      {
        prompt:
          "Run the statement from the first task again, and compare the buffers.",
        hint: "Nothing changes in the statement. PostgreSQL decides on its own whether the index is worth using.",
        answer: `explain (analyze, buffers)
select * from expenses where spent_on = '2020-03-04';`,
        check: {
          kind: "output",
          contains: ["expenses_spent_on_idx", "Buffers:"],
        },
      },
      {
        prompt:
          "Now look at the bill. Compare the size of `expenses` with the size of its new index.",
        hint: "`pg_relation_size('expenses')` gives the size in bytes, `pg_size_pretty(...)` around it makes the number readable.",
        answer: `select
  pg_size_pretty(pg_relation_size('expenses')),
  pg_size_pretty(pg_relation_size('expenses_spent_on_idx'));`,
        check: { kind: "rows" },
      },
    ],
  },
]
