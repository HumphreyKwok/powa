import { formatCents } from "../src/money.ts"
import type { Expense } from "../src/types.ts"

const ACTION =
  "min-h-11 px-2 font-medium text-teal-800 underline underline-offset-4"

type Props = {
  expenses: Expense[]
  onRepeat: (id: number) => void
  onRemove: (id: number) => void
}

export function ExpenseList({ expenses, onRepeat, onRemove }: Props) {
  if (expenses.length === 0) return <p>Nothing here yet.</p>

  return (
    <ul className="divide-y divide-slate-300">
      {expenses.map(({ id, spent_on, category, amount_cents, note }) => (
        <li
          key={id}
          className="flex flex-wrap items-center gap-x-4 py-2 sm:flex-nowrap"
        >
          <span className="w-24 tabular-nums">{spent_on}</span>
          <span className="grow">
            {category}
            {note && <span className="text-slate-600"> {note}</span>}
          </span>
          <span className="font-medium tabular-nums">
            {formatCents(amount_cents)}
          </span>
          <span className="flex w-full justify-end sm:w-auto">
            <button className={ACTION} onClick={() => onRepeat(id)}>
              Same again
              <span className="sr-only"> for number {id}</span>
            </button>
            <button className={ACTION} onClick={() => onRemove(id)}>
              Delete
              <span className="sr-only"> number {id}</span>
            </button>
          </span>
        </li>
      ))}
    </ul>
  )
}
