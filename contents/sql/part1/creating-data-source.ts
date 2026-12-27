import type { SqlExerciseData } from "@/lib/sql/types"

const CREATE_NOTEBOOK = `
create table notebook (
  spent_on date not null,
  what text not null,
  amount_cents int not null
);`

const MARCH = `
  ('2027-03-03', 'coffee', 3800),
  ('2027-03-03', 'bus', 1200),
  ('2027-03-04', 'Starbucks', 4200),
  ('2027-03-05', 'lunch', 6500),
  ('2027-03-08', 'Coffee', 3600),
  ('2027-03-09', 'train', 1150),
  ('2027-03-13', 'groceries', 21800)`

const ONE_MONTH = `${CREATE_NOTEBOOK}
insert into notebook values ${MARCH},
  ('2027-04-01', 'coffee', 3800);`

// Fifteen coffees written in eight different ways, one of them with a space at
// the end. The article quotes the three totals: 152.00, 1,500.00 and 598.00.
const THREE_MONTHS = `${CREATE_NOTEBOOK}
insert into notebook values
  ('2027-01-04', 'coffee', 3800),
  ('2027-01-05', 'bus', 1200),
  ('2027-01-06', 'Coffee', 3600),
  ('2027-01-08', 'lunch', 6500),
  ('2027-01-11', 'latte', 4500),
  ('2027-01-13', 'groceries', 18450),
  ('2027-01-15', 'coffee', 3800),
  ('2027-01-18', 'train', 1150),
  ('2027-01-20', 'Starbucks', 4200),
  ('2027-01-23', 'coffee table', 120000),
  ('2027-01-26', 'coffee ', 3800),
  ('2027-01-29', 'cinema', 11000),
  ('2027-02-01', 'COFFEE', 3800),
  ('2027-02-02', 'bus', 1200),
  ('2027-02-04', 'flat white', 4400),
  ('2027-02-06', 'groceries', 20300),
  ('2027-02-09', 'coffe', 3800),
  ('2027-02-11', 'lunch', 5800),
  ('2027-02-15', 'latte', 4500),
  ('2027-02-17', 'haircut', 18000),
  ('2027-02-19', 'coffee', 3800),
  ('2027-02-22', 'train', 1150),
  ('2027-02-24', 'Starbucks', 4200),
  ('2027-02-27', 'dinner', 24800), ${MARCH};`

const OTHER_SPELLINGS =
  "('coffee ', 'Coffee', 'COFFEE', 'coffe', 'Starbucks', 'latte', 'flat white')"

export const creatingDataSource: SqlExerciseData[] = [
  {
    id: "reading-the-notebook",
    title: "Reading the notebook",
    setup: ONE_MONTH,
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
    id: "chasing-the-coffee",
    title: "Chasing the coffee",
    setup: THREE_MONTHS,
    starter: "select sum(amount_cents) from notebook where what = 'coffee';",
    tasks: [
      {
        prompt: "Add up every line that says exactly `coffee`.",
        hint: "The query is in the box already.",
        answer: "select sum(amount_cents) from notebook where what = 'coffee';",
        check: { kind: "rows" },
      },
      {
        prompt:
          "Be less strict. Add up every line that contains the word coffee, in capital letters or not.",
        hint: "Replace `= 'coffee'` with `ilike '%coffee%'`. The percent signs stand for any text before and after.",
        answer:
          "select sum(amount_cents) from notebook where what ilike '%coffee%';",
        check: { kind: "rows" },
      },
      {
        prompt:
          "That is a lot of coffee. List every different `what` in the notebook, in alphabetical order.",
        hint: "`select distinct what` returns each value once, `order by what` sorts them.",
        answer: "select distinct what from notebook order by what;",
        check: { kind: "rows", ordered: true },
      },
      {
        prompt:
          "Rename every other way of writing coffee to `coffee`. Leave the furniture alone.",
        hint: "`update notebook set what = 'coffee' where what in ('Coffee', 'latte', ...)`. There are seven of them, and one is 'coffee ' with a space at the end.",
        answer: `update notebook
set what = 'coffee'
where what in ${OTHER_SPELLINGS};`,
        check: {
          kind: "state",
          query: `select not exists (
              select 1 from notebook where what in ${OTHER_SPELLINGS}
            )
            and (select count(*) = 15 from notebook where what = 'coffee')
            and exists (select 1 from notebook where what = 'coffee table')`,
        },
      },
      {
        prompt: "Run the first query again.",
        hint: "`select sum(amount_cents) from notebook where what = 'coffee';`",
        answer: "select sum(amount_cents) from notebook where what = 'coffee';",
        check: { kind: "rows" },
      },
    ],
  },
  {
    id: "taking-the-shortcut",
    title: "Taking the shortcut",
    setup: THREE_MONTHS,
    starter: `update notebook
set what = 'coffee'
where what ilike '%coffee%';`,
    tasks: [
      {
        prompt: "Run the shortcut in the box.",
        hint: "Nothing to change, only press Run.",
        answer: `update notebook
set what = 'coffee'
where what ilike '%coffee%';`,
        check: {
          kind: "state",
          query: `select exists (select 1 from notebook where what = 'coffee')
            and not exists (select 1 from notebook where what = 'coffee table')`,
        },
      },
      {
        prompt: "Count the lines that say `coffee table`.",
        hint: "`count(*)` counts the lines that are left after the `where`.",
        answer: "select count(*) from notebook where what = 'coffee table';",
        check: { kind: "rows" },
      },
      {
        prompt: "Find the most expensive `coffee` in the notebook.",
        hint: "`max(amount_cents)` returns the largest amount.",
        answer: "select max(amount_cents) from notebook where what = 'coffee';",
        check: { kind: "rows" },
      },
    ],
  },
]
