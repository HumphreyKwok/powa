import { formatCents } from "../src/money.ts"
import type { CategoryTotal } from "../src/types.ts"

type Props = {
  totals: CategoryTotal[]
  selected: string
  onSelect: (category: string) => void
}

export function Totals({ totals, selected, onSelect }: Props) {
  const cents = totals.reduce((sum, total) => sum + total.amount_cents, 0)
  const choices = [{ category: "", amount_cents: cents }, ...totals]

  return (
    <div
      role="group"
      aria-label="Totals"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {choices.map(({ category, amount_cents }) => (
        <button
          key={category}
          aria-pressed={category === selected}
          onClick={() => onSelect(category)}
          className="rounded-md border border-slate-500 p-3 text-left aria-pressed:border-teal-800 aria-pressed:bg-teal-50"
        >
          <span className="block">{category || "everything"}</span>
          <span className="text-xl font-bold tabular-nums">
            {formatCents(amount_cents)}
          </span>
        </button>
      ))}
    </div>
  )
}
