import type { SqlExerciseData } from "@/lib/sql/types"

import { CREATE_TABLES, hasIndex } from "./shared"

// 200,000 rows over ten years. Postgres does some extra work the first time it
// reads new rows, so the last query gets that out of the way. It has to run after
// the commit, otherwise the reader's first measurement is twice as high.
const TEN_YEARS = `${CREATE_TABLES}
begin;
insert into categories (name) values ('coffee'), ('transport'), ('food');
insert into expenses (spent_on, amount_cents, category_id)
select date '2017-01-01' + (i / 55), 100 + (i * 37) % 9000, 1 + i % 3
from generate_series(0, 199999) i;
analyze expenses;
commit;
select count(amount_cents) from expenses;`

const CREATE_DATE_INDEX =
  "create index expenses_spent_on_idx on expenses (spent_on);"

const FIND_ONE_DAY = `explain (analyze, buffers)
select * from expenses where spent_on = '2020-03-04';`

const ADD_A_THOUSAND = `explain (analyze, wal)
insert into expenses (spent_on, amount_cents, category_id)
select '2027-03-01', 500, 1 from generate_series(1, 1000);`

export const measuringTheTradeOff: SqlExerciseData[] = [
  {
    id: "measuring-the-trade-off",
    title: "Measuring the trade-off",
    setup: TEN_YEARS,
    starter: "select * from expenses where spent_on = '2020-03-04';",
    tasks: [
      {
        prompt:
          "Put `explain (analyze, buffers)` in front of the query in the box, and write down the first number of buffers.",
        hint: "Everything goes in one statement, the word `select` comes right after the closing bracket.",
        answer: FIND_ONE_DAY,
        check: {
          kind: "output",
          contains: ["Seq Scan on expenses", "Buffers:"],
        },
      },
      {
        prompt:
          "Now the writes. Add 1,000 expenses with `explain (analyze, wal)` in front, and write down the first number of `bytes`.",
        hint: "`insert into expenses (spent_on, amount_cents, category_id)`, then `select '2027-03-01', 500, 1 from generate_series(1, 1000)`.",
        answer: ADD_A_THOUSAND,
        check: { kind: "output", contains: ["Insert on expenses", "WAL:"] },
      },
      {
        prompt:
          "Add an index on `spent_on` and call it `expenses_spent_on_idx`.",
        hint: "`create index` takes a name, then `on`, the table, and the column in brackets.",
        answer: CREATE_DATE_INDEX,
        check: {
          kind: "state",
          query: `select ${hasIndex("expenses", "expenses_spent_on_idx", "spent_on")}`,
        },
      },
      {
        prompt:
          "Run the statement from the first task again, and compare the buffers.",
        hint: "Nothing changes in the statement. PostgreSQL decides on its own whether the index is worth using.",
        answer: FIND_ONE_DAY,
        check: {
          kind: "output",
          contains: ["expenses_spent_on_idx", "Buffers:"],
        },
      },
      {
        prompt: "Add another 1,000 expenses, and compare the bytes.",
        hint: "The same statement as in the second task.",
        answer: ADD_A_THOUSAND,
        check: { kind: "output", contains: ["Insert on expenses", "WAL:"] },
      },
      {
        prompt:
          "The last part of the bill. Compare the size of `expenses` with the size of its new index.",
        hint: "`pg_relation_size('expenses')` gives the size in bytes, `pg_size_pretty(...)` around it makes the number readable.",
        answer: `select
  pg_size_pretty(pg_relation_size('expenses')),
  pg_size_pretty(pg_relation_size('expenses_spent_on_idx'));`,
        check: { kind: "rows" },
      },
    ],
  },
  {
    id: "when-the-index-does-not-help",
    title: "When the index does not help",
    setup: `${TEN_YEARS}\n${CREATE_DATE_INDEX}`,
    starter: `explain (analyze, buffers)
select * from expenses where spent_on >= '2018-01-01';`,
    tasks: [
      {
        prompt:
          "The index on the date exists already. Ask for everything since 2018.",
        hint: "The statement is in the box.",
        answer: `explain (analyze, buffers)
select * from expenses where spent_on >= '2018-01-01';`,
        check: {
          kind: "output",
          contains: ["Seq Scan on expenses", "2018-01-01"],
        },
      },
      {
        prompt:
          "Ask for March 2020 by turning each date into text: `to_char(spent_on, 'YYYY-MM') = '2020-03'`.",
        hint: "Keep `explain (analyze, buffers)`, and replace everything after `where`.",
        answer: `explain (analyze, buffers)
select * from expenses where to_char(spent_on, 'YYYY-MM') = '2020-03';`,
        check: {
          kind: "output",
          contains: ["Seq Scan on expenses", "to_char"],
        },
      },
      {
        prompt:
          "Ask for the same month again, this time as a range between two dates.",
        hint: "`where spent_on >= '2020-03-01' and spent_on < '2020-04-01'`.",
        answer: `explain (analyze, buffers)
select * from expenses
where spent_on >= '2020-03-01' and spent_on < '2020-04-01';`,
        check: {
          kind: "output",
          contains: ["expenses_spent_on_idx", "2020-03-01"],
        },
      },
      {
        prompt:
          "Add a second index, on `category_id`, and call it `expenses_category_id_idx`.",
        hint: "The same command as before, with another name and another column.",
        answer:
          "create index expenses_category_id_idx on expenses (category_id);",
        check: {
          kind: "state",
          query: `select ${hasIndex("expenses", "expenses_category_id_idx", "category_id")}`,
        },
      },
      {
        prompt:
          "Read every expense of category `1`, and compare the buffers with the 1,082 pages of the table.",
        hint: "`where category_id = 1`. If there are two numbers after `Buffers`, add them up.",
        answer: `explain (analyze, buffers)
select * from expenses where category_id = 1;`,
        check: {
          kind: "output",
          contains: ["expenses_category_id_idx", "Buffers:"],
        },
      },
    ],
  },
]
