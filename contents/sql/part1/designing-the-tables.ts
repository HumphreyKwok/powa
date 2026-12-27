import type { SqlExerciseData } from "@/lib/sql/types"

import {
  CREATE_CATEGORIES,
  CREATE_EXPENSES,
  CREATE_TABLES,
  hasConstraint,
  isRequired,
  SEED,
} from "./shared"

const LOOSE_TABLE = `
create table loose_expenses (
  spent_on text,
  amount text,
  category text
);
insert into loose_expenses values
  ('2027-03-03', '38.00', 'coffee'),
  ('2027-03-03', '12.00', 'transport'),
  ('2027-03-04', '42.00', 'coffee'),
  ('2027-03-05', '65.00', 'food');`

export const designingTheTables: SqlExerciseData[] = [
  {
    id: "a-table-that-accepts-anything",
    title: "A table that accepts anything",
    setup: LOOSE_TABLE,
    starter: `insert into loose_expenses values
  ('31 February', 'about forty', 'coffee');`,
    tasks: [
      {
        prompt: "Record an expense of `about forty` on `31 February`.",
        hint: "The statement is in the box already.",
        answer: `insert into loose_expenses values
  ('31 February', 'about forty', 'coffee');`,
        check: {
          kind: "state",
          query: `select exists (
            select 1 from loose_expenses
            where spent_on = '31 February' and amount = 'about forty'
          )`,
        },
      },
      {
        prompt: "Read the table, and check that it is really there.",
        hint: "`select * from loose_expenses;`",
        answer: "select * from loose_expenses;",
        check: { kind: "rows" },
      },
      {
        prompt:
          "Add up the amounts. They are stored as text, so convert them with `amount::numeric` first.",
        hint: "`select sum(amount::numeric) from loose_expenses;` An error is the right answer.",
        answer: "select sum(amount::numeric) from loose_expenses;",
        check: { kind: "error", code: "22P02" },
      },
    ],
  },
  {
    id: "counting-money",
    title: "Counting money",
    setup: "",
    starter: "select sum(0.1::real) from generate_series(1, 10000);",
    tasks: [
      {
        prompt:
          "Add up ten cents ten thousand times, stored as `real`, which is one of the decimal types.",
        hint: "The query is in the box. `generate_series` produces ten thousand rows out of nothing.",
        answer: "select sum(0.1::real) from generate_series(1, 10000);",
        check: { kind: "rows" },
      },
      {
        prompt: "Do the same with the type `numeric`.",
        hint: "Replace `real` with `numeric`, nothing else changes.",
        answer: "select sum(0.1::numeric) from generate_series(1, 10000);",
        check: { kind: "rows" },
      },
      {
        prompt: "Now add up `10` cents ten thousand times, as whole numbers.",
        hint: "`sum(10)`, no conversion is needed.",
        answer: "select sum(10) from generate_series(1, 10000);",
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
    id: "leaning-on-the-rules",
    title: "Leaning on the rules",
    setup: `${CREATE_TABLES}\n${SEED}`,
    starter: "select * from categories;",
    tasks: [
      {
        prompt: "Rename the category `coffee` to `drinks`.",
        hint: "`update categories set name = 'drinks' where ...`, and do not forget the `where`.",
        answer: "update categories set name = 'drinks' where name = 'coffee';",
        check: {
          kind: "state",
          query: `select count(*) = 1 from categories
            where id = 1 and name = 'drinks'
              and exists (select 1 from categories where name = 'food')`,
        },
      },
      {
        prompt: "Delete the category `drinks`, it still has expenses in it.",
        hint: "`delete from categories where name = 'drinks';` The database should refuse.",
        answer: "delete from categories where name = 'drinks';",
        check: { kind: "error", code: "23503" },
      },
      {
        prompt:
          "Record 1,000 expenses at once, with `explain (analyze)` in front to see how the work was done.",
        hint: "Instead of `values`, use `select '2027-04-02', 500, 1 from generate_series(1, 1000)`.",
        answer: `explain (analyze)
insert into expenses (spent_on, amount_cents, category_id)
select '2027-04-02', 500, 1 from generate_series(1, 1000);`,
        check: {
          kind: "output",
          contains: ["Trigger for constraint", "calls=1000"],
        },
      },
    ],
  },
]
