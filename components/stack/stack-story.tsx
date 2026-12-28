"use client"

import { PropsWithChildren, ReactNode, useRef } from "react"

import { DatabaseLayer, ScreenLayer, ServerLayer } from "./layers"
import type { LayerName, Trip } from "./types"
import { useExpenses } from "./use-expenses"
import { useOpenness } from "./use-openness"

const NONSENSE = "about forty"

/** The layer that each step of the text is about. */
const STEP_LAYERS: readonly LayerName[] = [
  "screen",
  "server",
  "database",
  "database",
]

function Step({ title, children }: PropsWithChildren & { title: ReactNode }) {
  return (
    <div className="stack-step">
      <h2 className="stack-step-title display text-balance leading-[1.05]">
        {title}
      </h2>
      <div className="stack-text mt-4 max-w-[27rem] space-y-5 text-pretty">
        {children}
      </div>
    </div>
  )
}

function Chip({ trip }: { trip: Trip | null }) {
  return (
    <div
      aria-hidden
      className="stack-chip"
      data-at={trip?.at ?? "screen"}
      data-moving={trip !== null}
      data-refused={trip?.isRefused ?? false}
    >
      {trip && `${trip.what} ${trip.amount}`}
    </div>
  )
}

/** An application that works, and comes apart to show how. */
export function StackStory({ intro }: { intro: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null)
  const steps = useRef<HTMLDivElement>(null)
  const { stored, shown, trip, lastTrip, send } = useExpenses()
  const step = useOpenness({
    scene,
    steps,
    isForcedOpen: trip !== null,
  })

  const focus = trip?.at ?? STEP_LAYERS[step] ?? null

  return (
    <section className="stack-story mx-auto w-full max-w-[84rem] px-5 sm:px-8">
      <div className="stack-intro">{intro}</div>

      <div className="stack-stage bg-background">
        <div ref={scene} className="stack-scene h-full">
          <div className="stack-tilt">
            <DatabaseLayer expenses={stored} isFocus={focus === "database"} />
            <ServerLayer trip={trip ?? lastTrip} isFocus={focus === "server"} />
            <ScreenLayer
              expenses={shown}
              trip={trip}
              lastTrip={lastTrip}
              isFocus={focus === "screen"}
              onSend={send}
            />
            <Chip trip={trip} />
          </div>
        </div>
      </div>

      <div ref={steps} className="stack-steps">
        <Step title="The screen">
          <p>
            This is the part that people call the app. It knows surprisingly
            little, almost everything on it was sent by something else.
          </p>
        </Step>
        <Step title="The server">
          <p>
            It takes a message, checks it, and passes it on. The checking is the
            interesting part. “About forty” is a perfectly good amount for a
            human, so let&apos;s see what happens.
          </p>
          <button
            type="button"
            aria-disabled={trip !== null}
            onClick={() => send("lunch", NONSENSE)}
            className="rounded-md bg-primary px-5 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Send “{NONSENSE}”
          </button>
        </Step>
        <Step title="The database">
          <p>
            It still knows everything after the other two have been switched
            off. Technically you could replace them with a phone call, as long
            as somebody has the data.
          </p>
        </Step>
        <Step title="Why the course starts down here">
          <p>
            Most courses start with the screen, probably because it is nicer to
            look at. I think it is the wrong order. Everything above depends on
            the data, so a mistake down here is usually the most expensive one
            to correct. There are exceptions, as always.
          </p>
        </Step>
      </div>
    </section>
  )
}
