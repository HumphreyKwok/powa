"use client"

import { KeyboardEvent, useId, useState } from "react"
import { findExercise } from "@/contents/sql"
import { LuDatabase } from "react-icons/lu"

import type { SqlTable } from "@/lib/sql/types"
import { Button } from "@/components/ui/button"

import { SqlResult } from "./sql/sql-result"
import { SqlTasks } from "./sql/sql-tasks"
import { SqlStatus, useSqlExercise } from "./sql/use-sql-exercise"

const START_LABEL: Record<Exclude<SqlStatus, "ready">, string> = {
  idle: "Start the database",
  loading: "Starting...",
  failed: "Reload the page",
}

const START_MESSAGE: Record<Exclude<SqlStatus, "ready">, string> = {
  idle: "This is a real PostgreSQL that runs inside your browser. It downloads about 5 MB, nothing is installed, and nothing you type leaves this page.",
  loading:
    "Downloading and starting PostgreSQL, the first time takes a moment.",
  failed:
    "The database stopped working. Check your connection, then reload the page.",
}

function TableList({ tables }: { tables: SqlTable[] }) {
  if (tables.length === 0) {
    return <p className="!my-0 text-muted-foreground">No tables yet.</p>
  }

  return (
    <div className="font-code text-xs">
      {tables.map(({ name, columns }) => (
        <div key={name} className="break-words">
          <strong>{name}</strong> ({columns.join(", ")})
        </div>
      ))}
    </div>
  )
}

export default function SqlExercise({ id }: { id: string }) {
  const exercise = findExercise(id)
  const inputId = useId()
  const [sql, setSql] = useState(exercise.starter ?? "")
  const { status, outcome, tables, doneCount, isRunning, start, run } =
    useSqlExercise(exercise)

  // PGlite remembers a failed download, so only a reload can recover from it.
  const startOrReload = () =>
    status === "failed" ? window.location.reload() : start()

  const reset = () => {
    setSql(exercise.starter ?? "")
    start()
  }

  const runOnShortcut = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return
    event.preventDefault()
    run(sql)
  }

  return (
    <section
      aria-label={`SQL exercise: ${exercise.title}`}
      className="my-6 overflow-hidden rounded-md border bg-card text-card-foreground"
    >
      <p className="!my-0 flex items-center gap-2 border-b px-4 py-2 font-semibold">
        <LuDatabase className="h-4 w-4 shrink-0" />
        {exercise.title}
      </p>
      <div className="grid xl:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex min-w-0 flex-col gap-3 p-4">
          {status === "ready" ? (
            <>
              <TableList tables={tables} />
              <label htmlFor={inputId} className="sr-only">
                Your SQL
              </label>
              <textarea
                id={inputId}
                value={sql}
                rows={Math.min(Math.max(sql.split("\n").length, 5), 14)}
                onChange={(event) => setSql(event.target.value)}
                onKeyDown={runOnShortcut}
                placeholder="Write your SQL here"
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                className="w-full resize-y rounded-md border border-input bg-background p-3 font-code text-base leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-xs sm:leading-5"
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" disabled={isRunning} onClick={() => run(sql)}>
                  Run
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isRunning}
                  onClick={reset}
                >
                  Reset
                </Button>
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  Ctrl or Cmd + Enter
                </span>
              </div>
              <div aria-live="polite">
                <SqlResult outcome={outcome} />
              </div>
            </>
          ) : (
            <>
              <p className="!my-0">{START_MESSAGE[status]}</p>
              <Button
                size="sm"
                className="self-start"
                disabled={status === "loading"}
                onClick={startOrReload}
              >
                {START_LABEL[status]}
              </Button>
            </>
          )}
        </div>
        <div className="border-t p-4 xl:border-l xl:border-t-0">
          <SqlTasks
            tasks={exercise.tasks}
            doneCount={doneCount}
            isReady={status === "ready"}
          />
        </div>
      </div>
    </section>
  )
}
