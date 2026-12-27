import type { SqlExerciseData } from "@/lib/sql/types"

import { CREATE_TABLES, SEED } from "../part1/shared"

const TRACKER = `${CREATE_TABLES}\n${SEED}`

const ADD_WITH_NOTE = (note: string) =>
  `insert into expenses (spent_on, amount_cents, category_id, note)
values ('2027-04-02', 3800, 1, '${note}');`

const isRequiredPaidWith = `exists (
    select 1 from pg_attribute
    where attrelid = to_regclass('expenses')
      and attname = 'paid_with' and attnotnull
  )`

export const part2: SqlExerciseData[] = [
  {
    id: "one-quote-mark",
    title: "One quote mark",
    setup: TRACKER,
    starter: ADD_WITH_NOTE("O'Brien"),
    tasks: [
      {
        prompt:
          "This is what the program sends for a coffee at `O'Brien`. Run it and read the error.",
        hint: "Nothing to change. Look at where the text begins and where PostgreSQL thinks that it ends.",
        answer: ADD_WITH_NOTE("O'Brien"),
        check: { kind: "error", code: "42601" },
      },
      {
        prompt:
          "Now the note is `'); drop table expenses; --`. Put it between the two quote marks, where O'Brien was, and run it.",
        hint: "The last line becomes `values ('2027-04-02', 3800, 1, ''); drop table expenses; --');`",
        answer: ADD_WITH_NOTE("'); drop table expenses; --"),
        check: {
          kind: "state",
          query:
            "select to_regclass('expenses') is null and to_regclass('categories') is not null",
        },
      },
      {
        prompt: "Read your expenses.",
        hint: "`select * from expenses;`",
        answer: "select * from expenses;",
        check: { kind: "error", code: "42P01" },
      },
    ],
  },
  {
    id: "taking-it-back",
    title: "Taking it back",
    setup: TRACKER,
    starter: `begin;
delete from expenses;`,
    tasks: [
      {
        prompt: "Start a transaction and delete everything.",
        hint: "Both statements are in the box.",
        answer: `begin;
delete from expenses;`,
        check: {
          kind: "state",
          query: "select count(*) = 0 from expenses",
        },
      },
      {
        prompt: "Count the expenses that are left.",
        hint: "`select count(*) from expenses;`",
        answer: "select count(*) from expenses;",
        check: { kind: "rows" },
      },
      {
        prompt: "Change your mind.",
        hint: "`rollback;` takes back everything since `begin`.",
        answer: "rollback;",
        check: {
          kind: "state",
          query: "select count(*) = 8 from expenses",
        },
      },
      {
        prompt: "Count again.",
        hint: "`select count(*) from expenses;`",
        answer: "select count(*) from expenses;",
        check: { kind: "rows" },
      },
    ],
  },
  {
    id: "changing-a-full-table",
    title: "Changing a table that is full",
    setup: TRACKER,
    starter: "alter table expenses add column paid_with text not null;",
    tasks: [
      {
        prompt: "Add a column that cannot be empty, in one step.",
        hint: "The statement is in the box. An error is the right answer.",
        answer: "alter table expenses add column paid_with text not null;",
        check: { kind: "error", code: "23502" },
      },
      {
        prompt: "Add the same column, but let it be empty for now.",
        hint: "Remove `not null`.",
        answer: "alter table expenses add column paid_with text;",
        check: {
          kind: "state",
          query: `select exists (
            select 1 from pg_attribute
            where attrelid = to_regclass('expenses') and attname = 'paid_with'
          )`,
        },
      },
      {
        prompt: "Give every old expense the value `unknown`.",
        hint: "`update expenses set paid_with = 'unknown';` This time we do want every row.",
        answer: "update expenses set paid_with = 'unknown';",
        check: {
          kind: "state",
          query:
            "select count(*) = 8 from expenses where paid_with = 'unknown'",
        },
      },
      {
        prompt: "No row is empty any more, so forbid it from now on.",
        hint: "`alter table expenses alter column paid_with set not null;`",
        answer: "alter table expenses alter column paid_with set not null;",
        check: { kind: "state", query: `select ${isRequiredPaidWith}` },
      },
    ],
  },
]
