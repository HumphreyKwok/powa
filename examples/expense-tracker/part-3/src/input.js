import { Problem } from "./problem.js"

const MAX_CENTS = 100_000_000

function isDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false
  const date = new Date(`${text}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text)
}

function isAmount(value) {
  return Number.isInteger(value) && value > 0 && value <= MAX_CENTS
}

export function readId(text) {
  if (!/^\d{1,9}$/.test(text)) throw new Problem(404, `There is no "${text}"`)
  return Number(text)
}

export function readAmount(body) {
  if (!isAmount(body?.amount_cents)) {
    throw new Problem(400, "amount_cents has to be a whole number above zero")
  }
  return body.amount_cents
}

export function readExpense(body) {
  const { spent_on, category, note } = body ?? {}
  const amount_cents = readAmount(body)
  if (!isDate(spent_on)) {
    throw new Problem(400, "spent_on has to be a date like 2027-03-03")
  }
  if (typeof category !== "string") {
    throw new Problem(400, "category is missing")
  }
  if (note != null && typeof note !== "string") {
    throw new Problem(400, "note has to be text")
  }
  return { spent_on, amount_cents, category, note }
}

export function readPage(query) {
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
