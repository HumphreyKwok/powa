import { randomUUID } from "node:crypto"

import { createApi } from "./public/api.js"
import { formatCents, toCents } from "./src/money.ts"

const api = createApi(process.env.API_URL ?? "http://127.0.0.1:4000")

const commands = new Map<string, (...args: string[]) => Promise<void>>([
  [
    "list",
    async (category) => {
      for (const e of await api.list(category ? { category } : {})) {
        const amount = formatCents(e.amount_cents).padStart(9)
        console.log(e.id, e.spent_on, amount, e.category, e.note ?? "")
      }
    },
  ],
  [
    "total",
    async () => {
      const totals = await api.totals()
      const cents = totals.reduce((sum, t) => sum + t.amount_cents, 0)
      console.log(formatCents(cents))
    },
  ],
  [
    "add",
    async (amount, category, spent_on, note) => {
      const amount_cents = toCents(amount)
      const { id } = await api.add(
        { amount_cents, category, spent_on, note },
        randomUUID()
      )
      console.log(`Saved as number ${id}`)
    },
  ],
  [
    "edit",
    async (id, amount) => {
      await api.change(Number(id), toCents(amount))
      console.log(`Changed number ${id}`)
    },
  ],
  [
    "delete",
    async (id) => {
      await api.remove(Number(id))
      console.log(`Deleted number ${id}`)
    },
  ],
  [
    "split",
    async (id, amount, category) => {
      const added = await api.split(Number(id), toCents(amount), category)
      console.log(`Moved ${amount} to number ${added.id}`)
    },
  ],
])

const [name = "", ...args] = process.argv.slice(2)
const command = commands.get(name)

try {
  if (command) await command(...args)
  else console.log(`Commands: ${[...commands.keys()].join(", ")}`)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
