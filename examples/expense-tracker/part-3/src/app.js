import express from "express"

import {
  addExpense,
  changeAmount,
  listExpenses,
  removeExpense,
  totalsByCategory,
} from "./expenses.js"
import { readAmount, readExpense, readId, readPage } from "./input.js"
import { Problem } from "./problem.js"

function refuseWrites(request, response, next) {
  if (["GET", "HEAD"].includes(request.method)) return next()
  throw new Problem(403, "This copy is read-only")
}

// Express knows that this one is for errors because it takes four arguments.
function handleError(error, request, response, next) {
  const status = error.status ?? 500
  if (status >= 500) console.error(error)
  const message = status >= 500 ? "Something went wrong" : error.message
  response.status(status).json({ error: message })
}

export function createApp({ readOnly = false } = {}) {
  const app = express()
  app.use(express.json())
  if (readOnly) app.use(refuseWrites)

  app.get("/api/expenses", async (request, response) => {
    const { category, sort } = request.query
    const page = readPage(request.query)
    response.json(await listExpenses({ category, sort, ...page }))
  })

  app.post("/api/expenses", async (request, response) => {
    const id = await addExpense(readExpense(request.body))
    response.status(201).location(`/api/expenses/${id}`).json({ id })
  })

  app.patch("/api/expenses/:id", async (request, response) => {
    await changeAmount(readId(request.params.id), readAmount(request.body))
    response.status(204).end()
  })

  app.delete("/api/expenses/:id", async (request, response) => {
    await removeExpense(readId(request.params.id))
    response.status(204).end()
  })

  app.get("/api/totals", async (request, response) => {
    response.json(await totalsByCategory())
  })

  app.use((request) => {
    throw new Problem(404, `There is nothing at ${request.path}`)
  })
  app.use(handleError)
  return app
}
