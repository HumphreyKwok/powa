import type { PGlite } from "@electric-sql/pglite"

import type { SqlOutcome, SqlTable, SqlTask } from "@/lib/sql/types"

const MIDNIGHT_UTC = "T00:00:00.000Z"

const LIST_TABLES = `
  select table_name, column_name
  from information_schema.columns
  where table_schema = 'public'
  order by table_name, ordinal_position`

/** Downloads PGlite on first use, so a page costs nothing until it is needed. */
export async function openDatabase(setup: string): Promise<PGlite> {
  const { PGlite } = await import("@electric-sql/pglite")
  const db = new PGlite()
  await db.waitReady
  if (setup) await db.exec(setup)
  return db
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "NULL"
  if (value instanceof Date) {
    const iso = value.toISOString()
    return iso.endsWith(MIDNIGHT_UTC) ? iso.slice(0, 10) : iso
  }
  return typeof value === "object" ? JSON.stringify(value) : String(value)
}

function readError(error: unknown): { code: string; message: string } {
  const message = error instanceof Error ? error.message : String(error)
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : ""
  return { code, message }
}

/** Runs one or more statements and returns the last result set. */
export async function runSql(db: PGlite, sql: string): Promise<SqlOutcome> {
  try {
    const results = await db.exec(sql, { rowMode: "array" })
    const last = results.filter((result) => result.fields.length > 0).at(-1)
    const rows = (last?.rows ?? []) as unknown as unknown[][]

    return {
      ok: true,
      columns: last?.fields.map((field) => field.name) ?? [],
      rows: rows.map((row) => row.map(formatValue)),
    }
  } catch (error) {
    // Without this, a failure inside BEGIN would block every later statement.
    // Outside a transaction Postgres only answers with a warning.
    await db.exec("rollback")
    return { ok: false, ...readError(error) }
  }
}

function hasSameRows(
  actual: string[][],
  expected: string[][],
  ordered: boolean
): boolean {
  const toKeys = (rows: string[][]) => rows.map((row) => JSON.stringify(row))
  const [left, right] = [toKeys(actual), toKeys(expected)]
  const [a, b] = ordered ? [left, right] : [left.sort(), right.sort()]
  return a.length === b.length && a.every((key, index) => key === b[index])
}

export async function isTaskDone(
  db: PGlite,
  { answer, check }: SqlTask,
  outcome: SqlOutcome
): Promise<boolean> {
  if (check.kind === "error") return !outcome.ok && outcome.code === check.code
  if (!outcome.ok) return false

  if (check.kind === "output") {
    const output = outcome.rows.flat().join("\n")
    return check.contains.every((text) => output.includes(text))
  }

  if (check.kind === "state") {
    const state = await runSql(db, check.query)
    return state.ok && state.rows[0]?.[0] === "true"
  }

  const expected = await runSql(db, answer)
  return (
    expected.ok &&
    hasSameRows(outcome.rows, expected.rows, check.ordered ?? false)
  )
}

/** Returns how many tasks are done, since one statement may finish several. */
export async function countDoneTasks(
  db: PGlite,
  tasks: SqlTask[],
  alreadyDone: number,
  outcome: SqlOutcome
): Promise<number> {
  const next = tasks[alreadyDone]
  if (!next || !(await isTaskDone(db, next, outcome))) return alreadyDone
  return countDoneTasks(db, tasks, alreadyDone + 1, outcome)
}

export async function listTables(db: PGlite): Promise<SqlTable[]> {
  const outcome = await runSql(db, LIST_TABLES)
  if (!outcome.ok) return []

  const names = [...new Set(outcome.rows.map(([table]) => table))]
  return names.map((name) => ({
    name,
    columns: outcome.rows
      .filter(([table]) => table === name)
      .map(([, column]) => column),
  }))
}
