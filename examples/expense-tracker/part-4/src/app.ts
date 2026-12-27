import express from "express"
import type { NextFunction, Request, Response } from "express"

import {
  addExpense,
  changeAmount,
  listExpenses,
  removeExpense,
  repeatExpense,
  splitExpense,
  totalsByCategory,
} from "./expenses.ts"
import {
  readAmount,
  readCategory,
  readExpense,
  readId,
  readPage,
  readRequestId,
  readText,
} from "./input.ts"
import { Problem } from "./problem.ts"

function refuseWrites(
  request: Request,
  response: Response,
  next: NextFunction
) {
  if (["GET", "HEAD"].includes(request.method)) return next()
  throw new Problem(403, "This copy is read-only")
}

// A browser says where a request comes from, and a page cannot lie about it.
function refuseStrangers(
  request: Request,
  response: Response,
  next: NextFunction
) {
  const isRead = ["GET", "HEAD"].includes(request.method)
  const site = request.get("Sec-Fetch-Site") ?? "same-origin"
  if (isRead || site === "same-origin") return next()
  throw new Problem(403, "Only our own page may change something")
}

// Saves the expense and then loses every second answer, like a bad connection.
let posts = 0
function loseAnswers(request: Request, response: Response, next: NextFunction) {
  if (request.method === "POST" && posts++ % 2 === 0) {
    response.json = () => {
      request.socket.destroy()
      return response
    }
  }
  next()
}

type HttpError = Error & { status?: number }

// Express knows that this one is for errors because it takes four arguments.
function handleError(
  error: HttpError,
  request: Request,
  response: Response,
  next: NextFunction
) {
  const status = error.status ?? 500
  if (status >= 500) console.error(error)
  const message = status >= 500 ? "Something went wrong" : error.message
  response.status(status).json({ error: message })
}

type AppOptions = { readOnly?: boolean; badNetwork?: boolean }

export function createApp({ readOnly, badNetwork }: AppOptions = {}) {
  const app = express()
  app.use(express.static("public"))
  app.use(refuseStrangers)
  app.use(express.json())
  if (readOnly) app.use(refuseWrites)
  if (badNetwork) app.use(loseAnswers)

  app.get("/api/expenses", async (request, response) => {
    const category = readText(request.query.category)
    const sort = readText(request.query.sort)
    const page = readPage(request.query)
    response.json(await listExpenses({ category, sort, ...page }))
  })

  app.post("/api/expenses", async (request, response) => {
    const requestId = readRequestId(request.get("Idempotency-Key"))
    const id = await addExpense(readExpense(request.body), requestId)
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

  app.post("/api/expenses/:id/again", async (request, response) => {
    const id = await repeatExpense(readId(request.params.id))
    response.status(201).location(`/api/expenses/${id}`).json({ id })
  })

  app.post("/api/expenses/:id/split", async (request, response) => {
    const id = await splitExpense(
      readId(request.params.id),
      readAmount(request.body),
      readCategory(request.body)
    )
    response.status(201).location(`/api/expenses/${id}`).json({ id })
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
