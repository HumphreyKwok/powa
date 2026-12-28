import { FormEvent, PropsWithChildren, useState } from "react"

import { cn } from "@/lib/utils"

import { formatCents } from "./money"
import type { Expense, LayerName, Trip } from "./types"

const VISIBLE_ROWS = 3

/** What the form offers next, so that Save works again without typing. */
const SUGGESTIONS = [
  { what: "coffee", amount: "38.00" },
  { what: "train", amount: "11.50" },
  { what: "book", amount: "120.00" },
  { what: "coffee", amount: "36.00" },
] as const

type LayerProps = PropsWithChildren & { name: LayerName; isFocus: boolean }

function Layer({ name, isFocus, children }: LayerProps) {
  return (
    <div
      className="stack-layer"
      data-layer={name}
      data-focus={isFocus}
      aria-hidden={name !== "screen"}
    >
      {children}
    </div>
  )
}

type ScreenLayerProps = {
  expenses: readonly Expense[]
  trip: Trip | null
  lastTrip: Trip | null
  isFocus: boolean
  onSend: (what: string, amount: string) => Promise<boolean>
}

/** The last line adds up the rest, the lines have to match the total. */
function getLines(expenses: readonly Expense[]): readonly Expense[] {
  if (expenses.length <= VISIBLE_ROWS) return expenses
  const newest = expenses.slice(0, VISIBLE_ROWS - 1)
  const rest = expenses.slice(VISIBLE_ROWS - 1)
  const cents = rest.reduce((sum, expense) => sum + expense.cents, 0)
  return [...newest, { id: 0, what: `${rest.length} more`, cents }]
}

function getStatus(trip: Trip | null, lastTrip: Trip | null): string {
  if (trip && !trip.reply) return "Sending"
  if (lastTrip?.isRefused) return lastTrip.reply ?? ""
  return lastTrip ? "Saved" : ""
}

export function ScreenLayer({
  expenses,
  trip,
  lastTrip,
  isFocus,
  onSend,
}: ScreenLayerProps) {
  const [saves, setSaves] = useState(0)
  const [form, setForm] = useState<{ what: string; amount: string }>(
    SUGGESTIONS[0]
  )
  const total = expenses.reduce((sum, { cents }) => sum + cents, 0)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const isSaved = await onSend(form.what, form.amount)
    if (!isSaved) return
    setForm(SUGGESTIONS[(saves + 1) % SUGGESTIONS.length])
    setSaves(saves + 1)
  }

  const field =
    "min-w-0 border-b-2 border-[#260d12]/25 bg-transparent py-[0.35em] outline-none focus:border-[#c11540]"

  return (
    <Layer name="screen" isFocus={isFocus}>
      <div className="stack-app flex h-full flex-col">
        <div className="flex items-baseline justify-between">
          <span className="font-semibold">March</span>
          <span className="display text-[2.2em] leading-none">
            {formatCents(total)}
          </span>
        </div>
        <form
          onSubmit={submit}
          className="mt-[0.6em] grid grid-cols-[1fr_4.6em_auto] items-end gap-[0.6em]"
        >
          <input
            aria-label="What did you buy?"
            value={form.what}
            maxLength={16}
            autoComplete="off"
            onChange={(event) => setForm({ ...form, what: event.target.value })}
            className={field}
          />
          <input
            aria-label="How much was it?"
            value={form.amount}
            maxLength={14}
            autoComplete="off"
            onChange={(event) =>
              setForm({ ...form, amount: event.target.value })
            }
            className={cn(field, "text-right")}
          />
          <button
            type="submit"
            aria-disabled={trip !== null}
            className="bg-[#c11540] px-[0.8em] py-[0.4em] font-semibold text-white transition-colors hover:bg-[#260d12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c11540]"
          >
            Save
          </button>
        </form>
        <p
          aria-live="polite"
          className={cn(
            "mt-[0.25em] h-[1.35em] truncate text-[0.8em]",
            lastTrip?.isRefused ? "text-[#b01038]" : "text-[#260d12]/70"
          )}
        >
          {getStatus(trip, lastTrip)}
        </p>
        <ul className="mt-[0.2em] flex-1 overflow-hidden">
          {getLines(expenses).map(({ id, what, cents }) => (
            <li
              key={id}
              className={cn(
                "flex justify-between border-t border-[#260d12]/15 py-[0.42em]",
                id > 3 && "stack-new"
              )}
            >
              <span className="truncate">{what}</span>
              <span>{formatCents(cents)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Layer>
  )
}

function getAnswer(trip: Trip | null): string {
  if (!trip) return "200 OK"
  if (trip.reply) return trip.reply
  return trip.at === "database" ? "passed it on" : "checking"
}

/** The message, on the line where it lands, and the answer below it. */
export function ServerLayer({
  trip,
  isFocus,
}: {
  trip: Trip | null
  isFocus: boolean
}) {
  return (
    <Layer name="server" isFocus={isFocus}>
      <p className="stack-title display">Server</p>
      <div className="stack-lines">
        <p className="truncate">
          {trip ? `${trip.what} ${trip.amount}` : "GET /api/expenses"}
        </p>
        <p className="truncate">{getAnswer(trip)}</p>
      </div>
    </Layer>
  )
}

/** The newest row is on the line where the message lands. */
export function DatabaseLayer({
  expenses,
  isFocus,
}: {
  expenses: readonly Expense[]
  isFocus: boolean
}) {
  return (
    <Layer name="database" isFocus={isFocus}>
      <p className="stack-title display">Database</p>
      <div className="stack-lines">
        {expenses.slice(0, VISIBLE_ROWS).map(({ id, what, cents }) => (
          <p
            key={id}
            className={cn(
              "grid grid-cols-[2ch_1fr_auto] gap-x-[1ch]",
              id > 3 && "stack-new"
            )}
          >
            <span>{id}</span>
            <span className="truncate">{what}</span>
            <span>{cents}</span>
          </p>
        ))}
      </div>
    </Layer>
  )
}
