import { Problem } from "./problem.ts"
import type { NewExpense } from "./types.ts"

const MAX_CENTS = 100_000_000

function isDate(text: unknown): text is string {
  if (typeof text !== "string") return false
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false
  const date = new Date(`${text}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text)
}

function isAmount(value: unknown): value is number {
  return (
    Number.isInteger(value) && Number(value) > 0 && Number(value) <= MAX_CENTS
  )
}

export function readId(text: string): number {
  if (!/^\d{1,9}$/.test(text)) throw new Problem(404, `There is no "${text}"`)
  return Number(text)
}

type Body = Record<string, unknown> | undefined

export function readAmount(body: Body): number {
  const amount = body?.amount_cents
  if (!isAmount(amount)) {
    throw new Problem(400, "amount_cents has to be a whole number above zero")
  }
  return amount
}

export function readCategory(body: Body): string {
  const category = body?.category
  if (typeof category !== "string") {
    throw new Problem(400, "category is missing")
  }
  return category
}

export function readExpense(body: Body): NewExpense {
  const { spent_on, note } = body ?? {}
  const amount_cents = readAmount(body)
  const category = readCategory(body)
  if (!isDate(spent_on)) {
    throw new Problem(400, "spent_on has to be a date like 2027-03-03")
  }
  if (note != null && typeof note !== "string") {
    throw new Problem(400, "note has to be text")
  }
  return { spent_on, amount_cents, category, note }
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export function readRequestId(header: string | undefined): string | null {
  if (header === undefined) return null
  if (!UUID.test(header))
    throw new Problem(400, "Idempotency-Key is not a UUID")
  return header
}

export function readText(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined
}

type Page = { limit: number; offset: number }

export function readPage(query: Record<string, unknown>): Page {
  const limit = Number(query.limit ?? 50)
  const offset = Number(query.offset ?? 0)
  const isValid =
    Number.isInteger(limit) &&
    Number.isInteger(offset) &&
    limit >= 1 &&
    limit <= 100 &&
    offset >= 0
  if (!isValid) throw new Problem(400, "limit has to be between 1 and 100")
  return { limit, offset }
}

export function readLogin(body: Body): { email: string; password: string } {
  const { email, password } = body ?? {}
  if (typeof email !== "string" || typeof password !== "string") {
    throw new Problem(400, "email and password are missing")
  }
  if (email.length > 200 || password.length > 200) {
    throw new Problem(400, "email or password is too long")
  }
  return { email, password }
}
