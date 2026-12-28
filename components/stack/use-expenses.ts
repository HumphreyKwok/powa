import { useCallback, useEffect, useRef, useState } from "react"

import { toCents } from "./money"
import type { Expense, LayerName, Trip } from "./types"

const FIRST_EXPENSES: readonly Expense[] = [
  { id: 3, what: "lunch", cents: 6500 },
  { id: 2, what: "Starbucks", cents: 4200 },
  { id: 1, what: "bus", cents: 1200 },
]

/** Long enough to follow the message with your eyes. */
const OPENING_MS = 550
const STOP_MS = 620

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms))

function getComplaint(what: string, amount: string): string | null {
  if (what.trim() === "") return "400, what did you buy?"
  if (toCents(amount) === null) return "400, not an amount"
  return null
}

/**
 * The screen and the database keep their own copy of the expenses, and the
 * screen only learns about a new one when the answer has come back.
 */
export function useExpenses() {
  const [stored, setStored] = useState(FIRST_EXPENSES)
  const [shown, setShown] = useState(FIRST_EXPENSES)
  const [trip, setTrip] = useState<Trip | null>(null)
  const [lastTrip, setLastTrip] = useState<Trip | null>(null)
  const isBusy = useRef(false)
  const isMounted = useRef(true)

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  const send = useCallback(
    async (what: string, amount: string): Promise<boolean> => {
      if (isBusy.current) return false
      isBusy.current = true

      const complaint = getComplaint(what, amount)
      const start = { what: what.trim(), amount, reply: null, isRefused: false }

      const goTo = async (at: LayerName, change: Partial<Trip>, ms: number) => {
        if (!isMounted.current) return
        const next: Trip = { ...start, ...change, at }
        setTrip(next)
        setLastTrip(next)
        await wait(ms)
      }

      await goTo("screen", {}, OPENING_MS)
      await goTo("server", {}, STOP_MS)

      if (complaint) {
        const refusal = { reply: complaint, isRefused: true }
        await goTo("server", refusal, STOP_MS * 2)
        await goTo("screen", refusal, STOP_MS)
      } else {
        await goTo("database", {}, STOP_MS)
        const expense: Expense = {
          id: stored[0].id + 1,
          what: start.what,
          cents: toCents(amount) ?? 0,
        }
        const next = [expense, ...stored]
        setStored(next)
        await goTo("database", {}, STOP_MS)
        await goTo("server", { reply: "201 Created" }, STOP_MS)
        setShown(next)
        await goTo("screen", { reply: "201 Created" }, STOP_MS)
      }

      if (isMounted.current) setTrip(null)
      isBusy.current = false
      return complaint === null
    },
    [stored]
  )

  return { stored, shown, trip, lastTrip, send }
}
