"use client"

import { useState } from "react"
import { LuCheck } from "react-icons/lu"

import type { SqlTask } from "@/lib/sql/types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

import { CodeText } from "./code-text"

type Help = "none" | "hint" | "answer"

function TaskHelp({ task }: { task: SqlTask }) {
  const [help, setHelp] = useState<Help>("none")
  const toggle = (next: Help) => setHelp(help === next ? "none" : next)

  return (
    <div className="mt-2 flex flex-col gap-2">
      <div className="flex gap-2">
        <Button
          size="xs"
          variant="outline"
          aria-expanded={help === "hint"}
          onClick={() => toggle("hint")}
        >
          Hint
        </Button>
        <Button
          size="xs"
          variant="outline"
          aria-expanded={help === "answer"}
          onClick={() => toggle("answer")}
        >
          Answer
        </Button>
      </div>
      {help === "hint" && (
        <p className="!my-0 text-xs text-muted-foreground">
          <CodeText>{task.hint}</CodeText>
        </p>
      )}
      {help === "answer" && (
        <div className="overflow-x-auto whitespace-pre rounded-md border bg-background p-2 font-code text-xs">
          {task.answer}
        </div>
      )}
    </div>
  )
}

type SqlTasksProps = {
  tasks: SqlTask[]
  doneCount: number
  isReady: boolean
}

export function SqlTasks({ tasks, doneCount, isReady }: SqlTasksProps) {
  return (
    <div>
      <p className="!mb-2 !mt-0 font-semibold">
        Tasks{" "}
        <span className="font-normal text-muted-foreground">
          {doneCount} of {tasks.length}
        </span>
      </p>
      <ol className="!my-0 flex list-none flex-col gap-3 !p-0">
        {tasks.map((task, index) => {
          const isDone = index < doneCount
          const isActive = isReady && index === doneCount

          return (
            <li
              key={task.prompt}
              className={cn(
                "!my-0 flex gap-2 !p-0",
                !isDone && !isActive && "text-muted-foreground"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px]",
                  isDone && "border-green-700 bg-green-700 text-white",
                  isActive && "border-primary font-semibold"
                )}
              >
                {isDone ? <LuCheck className="h-3 w-3" /> : index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <CodeText>{task.prompt}</CodeText>
                {isDone && <span className="sr-only"> (done)</span>}
                {isActive && <TaskHelp task={task} />}
              </div>
            </li>
          )
        })}
      </ol>
      {doneCount === tasks.length && (
        <p className="!mb-0 !mt-3 font-semibold" role="status">
          All done. Feel free to keep playing with it.
        </p>
      )}
    </div>
  )
}
