"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

const QUESTIONS = [
  {
    word: "Problem",
    question: "What are we trying to solve?",
    // A letter this big has a gap on its left, the text below has none.
    align: "-ml-[0.065em]",
  },
  { word: "Option", question: "What do we pick?", align: "-ml-[0.045em]" },
  { word: "Why", question: "What do we get, and what do we pay?", align: "" },
  {
    word: "Alternatives",
    question: "What else could have done it?",
    align: "",
  },
] as const

const TOOLS = [
  {
    name: "PostgreSQL",
    answers: [
      "You had three coffees, and the notebook found one.",
      "A relational database, and PostgreSQL is one of them.",
      "Wrong records are refused. We pay with slower writes and a server to look after.",
      "A text file, a spreadsheet, or a document database.",
    ],
  },
  {
    name: "React",
    answers: [
      "You deleted a coffee, and the total still counts it.",
      "Let the screen follow from the data, with React.",
      "No number is forgotten. We pay with a build step, and a download before the first expense.",
      "Finished pages from the server, or plain JavaScript.",
    ],
  },
  {
    name: "Docker",
    answers: [
      "It runs on the server, and nobody could build a second one.",
      "Pack the application with everything it needs, with Docker.",
      "What you tested is what runs, byte by byte. We pay with a few hundred MB.",
      "Copy the files by hand, or rent a platform that does it for you.",
    ],
  },
] as const

/** The tool changes when you press another one, and the questions stay. */
export function FourQuestions() {
  const [tool, setTool] = useState<(typeof TOOLS)[number]>(TOOLS[0])

  return (
    <div>
      <div className="flex flex-wrap gap-x-7 gap-y-2 text-xl sm:text-2xl">
        {TOOLS.map((item) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={item.name === tool.name}
            onClick={() => setTool(item)}
            className={cn(
              "border-b-[3px] pb-1 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              item.name === tool.name
                ? "border-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {item.name}
          </button>
        ))}
      </div>

      <dl className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
        {QUESTIONS.map(({ word, question, align }, index) => (
          <div
            key={word}
            className="grid grid-cols-[5.5rem_1fr] items-start gap-x-4 sm:block"
          >
            <span
              aria-hidden
              className={cn(
                "display row-span-3 block text-[4.6rem] leading-[0.74] text-primary sm:mb-7 sm:text-[9rem] lg:text-[min(13vw,12rem)]",
                align
              )}
            >
              {word[0]}
            </span>
            <dt>
              <span className="block text-xl font-semibold">{word}</span>
              <span className="block text-base text-muted-foreground">
                {question}
              </span>
            </dt>
            <dd
              key={tool.name}
              aria-live="polite"
              className="stack-swap mt-3 text-lg leading-snug lg:min-h-[7.5rem]"
            >
              {tool.answers[index]}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
