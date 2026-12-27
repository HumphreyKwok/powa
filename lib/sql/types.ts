export type SqlCheck =
  /** The reader's rows must match the rows returned by the task's answer. */
  | { kind: "rows"; ordered?: boolean }
  /** The query must return a single `true` once the task is done. */
  | { kind: "state"; query: string }
  /** Postgres must refuse the statement with this SQLSTATE code. */
  | { kind: "error"; code: string }
  /** The result must mention all of these, for output that varies like EXPLAIN. */
  | { kind: "output"; contains: string[] }

export type SqlTask = {
  prompt: string
  hint: string
  answer: string
  check: SqlCheck
}

export type SqlExerciseData = {
  id: string
  title: string
  /** SQL that prepares the database before the reader starts. */
  setup: string
  /** Text already in the query box when the exercise opens. */
  starter?: string
  tasks: SqlTask[]
}

export type SqlOutcome =
  | { ok: true; columns: string[]; rows: string[][] }
  | { ok: false; code: string; message: string }

export type SqlTable = { name: string; columns: string[] }
