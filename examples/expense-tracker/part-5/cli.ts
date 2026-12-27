import { randomUUID } from "node:crypto"
import { readFile, writeFile } from "node:fs/promises"
import { createInterface } from "node:readline/promises"

import { formatCents, toCents } from "./src/money.ts"
import { createApi } from "./web/api.ts"

const SESSION_FILE = new URL("./.session", import.meta.url)
const baseUrl = process.env.API_URL ?? "http://127.0.0.1:4000"
const cookie = await readFile(SESSION_FILE, "utf8").catch(() => undefined)
const api = createApi({ baseUrl, cookie })

async function askPassword(): Promise<string> {
  const { stdin: input, stdout: output } = process
  const questions = createInterface({ input, output })
  const password = await questions.question("Password: ")
  questions.close()
  return password
}

// A browser keeps the cookie on its own, here we have to do it.
async function login(email: string) {
  const response = await fetch(`${baseUrl}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: await askPassword() }),
  })
  if (!response.ok) throw new Error("Wrong email or password")
  const [session = ""] = response.headers.getSetCookie()
  await writeFile(SESSION_FILE, session.split(";")[0], { mode: 0o600 })
  console.log("Logged in")
}

const commands = new Map<string, (...args: string[]) => Promise<void>>([
  ["login", login],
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
