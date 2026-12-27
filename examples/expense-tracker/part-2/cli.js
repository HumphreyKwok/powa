import { pool } from "./src/db.js"
import {
  addExpense,
  changeAmount,
  listExpenses,
  removeExpense,
  splitExpense,
  totalCents,
} from "./src/expenses.js"
import { formatCents, toCents } from "./src/money.js"

const HELP = `Usage:
  node cli.js list [category] [date|amount]
  node cli.js add <amount> <category> <date> [note]
  node cli.js edit <id> <amount>
  node cli.js delete <id>
  node cli.js split <id> <amount> <category>
  node cli.js total`

const commands = {
  async list(category, sort) {
    const expenses = await listExpenses({ category, sort })
    for (const e of expenses) {
      const amount = formatCents(e.amount_cents).padStart(9)
      console.log(
        `${String(e.id).padStart(3)}  ${e.spent_on}  ${amount}  ${e.category}  ${e.note ?? ""}`
      )
    }
  },
  async add(amount, category, spent_on, note) {
    const amount_cents = toCents(amount)
    const id = await addExpense({ amount_cents, category, spent_on, note })
    console.log(`Saved as number ${id}`)
  },
  async edit(id, amount) {
    await changeAmount(id, toCents(amount))
    console.log(`Changed number ${id}`)
  },
  async delete(id) {
    await removeExpense(id)
    console.log(`Deleted number ${id}`)
  },
  async split(id, amount, category) {
    const added = await splitExpense(id, toCents(amount), category)
    console.log(`Moved ${amount} to number ${added}`)
  },
  async total() {
    console.log(formatCents(await totalCents()))
  },
}

const [name, ...args] = process.argv.slice(2)
const command = commands[name]

try {
  if (command) await command(...args)
  else console.log(HELP)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
