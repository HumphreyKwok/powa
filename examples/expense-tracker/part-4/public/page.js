// @ts-check
import { createApi } from "./api.js"

/** @import { CategoryTotal, Expense } from "../src/types.ts" */

const api = createApi()

/** @param {string} id */
function find(id) {
  const element = document.getElementById(id)
  if (!element) throw new Error(`The page has no element called ${id}`)
  return element
}

const form = /** @type {HTMLFormElement} */ (find("add"))

/** @param {number} cents */
const formatCents = (cents) => (cents / 100).toFixed(2)

/**
 * @param {string} tag
 * @param {string} text
 */
function element(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}

/** @param {Expense} expense */
function toRow({ spent_on, category, amount_cents, note }) {
  const row = document.createElement("tr")
  const texts = [spent_on, category, formatCents(amount_cents), note ?? ""]
  row.append(...texts.map((text) => element("td", text)))
  return row
}

/** @param {CategoryTotal[]} totals */
function showTotals(totals) {
  const sum = totals.reduce((cents, total) => cents + total.amount_cents, 0)
  find("total").textContent = formatCents(sum)
}

async function refresh() {
  const [expenses, totals] = await Promise.all([api.list(), api.totals()])
  find("list").replaceChildren(...expenses.map(toRow))
  showTotals(totals)
  return totals
}

let requestId = crypto.randomUUID()

form.addEventListener("submit", async (event) => {
  event.preventDefault()
  const data = new FormData(form)
  const message = find("message")
  message.textContent = "Saving..."
  try {
    const expense = {
      spent_on: String(data.get("spent_on")),
      category: String(data.get("category")),
      amount_cents: Math.round(Number(data.get("amount")) * 100),
      note: String(data.get("note")) || null,
    }
    await api.add(expense, requestId)
    requestId = crypto.randomUUID()
    form.reset()
    await refresh()
    message.textContent = "Saved"
  } catch (error) {
    message.textContent = error instanceof Error ? error.message : String(error)
  }
})

const totals = await refresh()
find("categories").append(
  ...totals.map(({ category }) => element("option", category))
)
