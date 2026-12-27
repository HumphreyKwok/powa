import type { SqlExerciseData } from "@/lib/sql/types"

import { CREATE_TABLES, SEED } from "./shared"

const BUDGETS = `
create table budgets (
  category_id int not null references categories (id),
  month date not null,
  amount_cents int not null check (amount_cents > 0),
  primary key (category_id, month)
);
insert into budgets (category_id, month, amount_cents) values
  (1, '2027-01-01', 10000), (1, '2027-02-01', 10000), (1, '2027-03-01', 10000),
  (2, '2027-01-01', 5000), (2, '2027-02-01', 5000), (2, '2027-03-01', 5000),
  (3, '2027-01-01', 30000), (3, '2027-02-01', 30000), (3, '2027-03-01', 30000);`

const WITH_BUDGETS = `${CREATE_TABLES}\n${SEED}\n${BUDGETS}`

const TRIPLED_TOTAL = `select sum(e.amount_cents)
from expenses e
join budgets b on b.category_id = e.category_id
where e.spent_on >= '2027-03-01' and e.spent_on < '2027-04-01';`

export const askingBetterQuestions: SqlExerciseData[] = [
  {
    id: "a-total-three-times-too-high",
    title: "A total that is three times too high",
    setup: WITH_BUDGETS,
    starter: TRIPLED_TOTAL,
    tasks: [
      {
        prompt: "Run the report in the box, it adds up March.",
        hint: "Nothing to change. You are not supposed to understand the `join` yet.",
        answer: TRIPLED_TOTAL,
        check: { kind: "rows" },
      },
      {
        prompt: "Add up March again, using only the `expenses` table.",
        hint: "Delete the line that starts with `join`, the rest can stay.",
        answer: `select sum(e.amount_cents)
from expenses e
where e.spent_on >= '2027-03-01' and e.spent_on < '2027-04-01';`,
        check: { kind: "rows" },
      },
    ],
  },
  {
    id: "asking-better-questions",
    title: "Asking better questions",
    setup: `${CREATE_TABLES}\n${SEED}`,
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
    id: "the-missing-category",
    title: "The missing category",
    setup: `${CREATE_TABLES}\n${SEED}\ninsert into categories (name) values ('gym');`,
    starter: `select c.name, sum(e.amount_cents)
from categories c
join expenses e on e.category_id = c.id
group by c.name;`,
    tasks: [
      {
        prompt: "Run the report in the box, and look for the gym.",
        hint: "Nothing to change. There are four categories, count the lines.",
        answer: `select c.name, sum(e.amount_cents)
from categories c
join expenses e on e.category_id = c.id
group by c.name;`,
        check: { kind: "rows" },
      },
      {
        prompt: "Change one word, so that every category shows up.",
        hint: "`left join` keeps every row of the table on its left, which is `categories` here.",
        answer: `select c.name, sum(e.amount_cents)
from categories c
left join expenses e on e.category_id = c.id
group by c.name;`,
        check: { kind: "rows" },
      },
      {
        prompt: "The gym says NULL. Show `0` instead.",
        hint: "`coalesce(a, b)` returns `b` when `a` is NULL. Wrap it around the `sum`.",
        answer: `select c.name, coalesce(sum(e.amount_cents), 0)
from categories c
left join expenses e on e.category_id = c.id
group by c.name;`,
        check: { kind: "rows" },
      },
    ],
  },
  {
    id: "finding-the-extra-rows",
    title: "Finding the extra rows",
    setup: WITH_BUDGETS,
    starter: `select e.id, e.amount_cents, b.month
from expenses e
join budgets b on b.category_id = e.category_id
where e.id = 1;`,
    tasks: [
      {
        prompt:
          "Look at one expense only, and count how many times it appears.",
        hint: "The query is in the box, it keeps the expense with `id` 1.",
        answer: `select e.id, e.amount_cents, b.month
from expenses e
join budgets b on b.category_id = e.category_id
where e.id = 1;`,
        check: { kind: "rows" },
      },
      {
        prompt:
          "Fix the total of March. Join only the budget of `'2027-03-01'`.",
        hint: "A `join` can have two conditions: `on b.category_id = e.category_id and b.month = '2027-03-01'`.",
        answer: `select sum(e.amount_cents)
from expenses e
join budgets b
  on b.category_id = e.category_id and b.month = '2027-03-01'
where e.spent_on >= '2027-03-01' and e.spent_on < '2027-04-01';`,
        check: { kind: "rows" },
      },
      {
        prompt:
          "Now the report we wanted. For March, show the name of each category, what you spent and its budget.",
        hint: "Join `categories` as well, then `group by c.name, b.amount_cents`.",
        answer: `select c.name, sum(e.amount_cents), b.amount_cents
from expenses e
join categories c on c.id = e.category_id
join budgets b
  on b.category_id = e.category_id and b.month = '2027-03-01'
where e.spent_on >= '2027-03-01' and e.spent_on < '2027-04-01'
group by c.name, b.amount_cents;`,
        check: { kind: "rows" },
      },
    ],
  },
]
