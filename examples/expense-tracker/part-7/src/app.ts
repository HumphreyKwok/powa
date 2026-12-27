import express from "express"
import type { NextFunction, Request, Response } from "express"

import { pool } from "./db.ts"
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
  readLogin,
  readPage,
  readRequestId,
  readText,
} from "./input.ts"
import { limitFailures } from "./limit.ts"
import { logRequests } from "./log.ts"
import { Problem } from "./problem.ts"
import { clearToken, readToken, requireUser, setToken } from "./session.ts"
import { login, logout } from "./users.ts"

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

// Loses every second answer to a POST after saving, and delays the lists.
let posts = 0
function beUnreliable(
  request: Request,
  response: Response,
  next: NextFunction
) {
  if (request.method === "POST" && posts++ % 2 === 0) {
    response.json = () => {
      request.socket.destroy()
      return response
    }
  }
  if (request.path === "/api/expenses" && request.method === "GET") {
    setTimeout(next, Math.random() * 1500)
    return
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
  app.get("/health", async (request, response) => {
    await pool.query("select 1")
    response.json({ version: process.env.VERSION ?? "local" })
  })

  app.use(logRequests)
  app.use(express.static("dist"))
  app.use(refuseStrangers)
  app.use(express.json())
  if (readOnly) app.use(refuseWrites)
  if (badNetwork) app.use(beUnreliable)

  app.post("/api/login", async (request, response) => {
    const { email, password } = readLogin(request.body)
    const { user, token } = await limitFailures(email.toLowerCase(), () =>
      login(email, password)
    )
    setToken(response, token)
    response.json(user)
  })

  app.post("/api/logout", async (request, response) => {
    await logout(readToken(request))
    clearToken(response)
    response.status(204).end()
  })

  // Everything below this line needs a login.
  app.use("/api", requireUser)

  app.get("/api/me", (request, response) => {
    response.json(response.locals.user)
  })

  app.get("/api/expenses", async (request, response) => {
    const { user } = response.locals
    const category = readText(request.query.category)
    const sort = readText(request.query.sort)
    const page = readPage(request.query)
    response.json(await listExpenses(user.id, { category, sort, ...page }))
  })

  app.post("/api/expenses", async (request, response) => {
    const requestId = readRequestId(request.get("Idempotency-Key"))
    const { user } = response.locals
    const id = await addExpense(user.id, readExpense(request.body), requestId)
    response.status(201).location(`/api/expenses/${id}`).json({ id })
  })

  app.patch("/api/expenses/:id", async (request, response) => {
    const { user } = response.locals
    const amount = readAmount(request.body)
    await changeAmount(user.id, readId(request.params.id), amount)
    response.status(204).end()
  })

  app.delete("/api/expenses/:id", async (request, response) => {
    await removeExpense(response.locals.user.id, readId(request.params.id))
    response.status(204).end()
  })

  app.post("/api/expenses/:id/again", async (request, response) => {
    const requestId = readRequestId(request.get("Idempotency-Key"))
    const { user } = response.locals
    const id = await repeatExpense(
      user.id,
      readId(request.params.id),
      requestId
    )
    response.status(201).location(`/api/expenses/${id}`).json({ id })
  })

  app.post("/api/expenses/:id/split", async (request, response) => {
    const id = await splitExpense(
      response.locals.user.id,
      readId(request.params.id),
      readAmount(request.body),
      readCategory(request.body)
    )
    response.status(201).location(`/api/expenses/${id}`).json({ id })
  })

  app.get("/api/totals", async (request, response) => {
    response.json(await totalsByCategory(response.locals.user.id))
  })

  app.use((request) => {
    throw new Problem(404, `There is nothing at ${request.path}`)
  })
  app.use(handleError)
  return app
}
