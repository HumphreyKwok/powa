"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { PGlite } from "@electric-sql/pglite"

import {
  countDoneTasks,
  listTables,
  openDatabase,
  runSql,
} from "@/lib/sql/engine"
import type { SqlExerciseData, SqlOutcome, SqlTable } from "@/lib/sql/types"

export type SqlStatus = "idle" | "loading" | "ready" | "failed"

type Progress = {
  outcome: SqlOutcome | null
  tables: SqlTable[]
  doneCount: number
}

const NO_PROGRESS: Progress = { outcome: null, tables: [], doneCount: 0 }

/** Owns the database behind one exercise, from the first click to unmount. */
export function useSqlExercise({ setup, tasks }: SqlExerciseData) {
  const database = useRef<PGlite | null>(null)
  const isMounted = useRef(true)
  const [status, setStatus] = useState<SqlStatus>("idle")
  const [progress, setProgress] = useState<Progress>(NO_PROGRESS)
  const [isRunning, setIsRunning] = useState(false)

  const closeDatabase = useCallback(async () => {
    const current = database.current
    database.current = null
    await current?.close()
  }, [])

  const fail = useCallback((error: unknown) => {
    console.error("The in-page database stopped working:", error)
    setStatus("failed")
  }, [])

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
      closeDatabase().catch((error) =>
        console.error("Could not close the in-page database:", error)
      )
    }
  }, [closeDatabase])

  const start = useCallback(async () => {
    setStatus("loading")
    setProgress(NO_PROGRESS)
    try {
      await closeDatabase()
      const db = await openDatabase(setup)
      if (!isMounted.current) return void (await db.close())

      database.current = db
      setProgress({ ...NO_PROGRESS, tables: await listTables(db) })
      setStatus("ready")
    } catch (error) {
      fail(error)
    }
  }, [closeDatabase, fail, setup])

  const run = useCallback(
    async (sql: string) => {
      const db = database.current
      if (!db || isRunning) return

      setIsRunning(true)
      try {
        const outcome = await runSql(db, sql)
        const doneCount = await countDoneTasks(
          db,
          tasks,
          progress.doneCount,
          outcome
        )
        setProgress({ outcome, doneCount, tables: await listTables(db) })
      } catch (error) {
        fail(error)
      } finally {
        setIsRunning(false)
      }
    },
    [fail, isRunning, progress.doneCount, tasks]
  )

  return { ...progress, status, isRunning, start, run }
}
