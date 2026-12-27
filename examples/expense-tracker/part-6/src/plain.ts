import { createReadStream } from "node:fs"
import { stat } from "node:fs/promises"
import http from "node:http"
import type { IncomingMessage, ServerResponse } from "node:http"
import path from "node:path"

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
import { Problem } from "./problem.ts"
import type { User } from "./types.ts"
import { findUser, login, logout, SESSION_DAYS } from "./users.ts"

// The same API as in app.ts, with nothing but what Node brings along.

const MAX_BODY_BYTES = 100 * 1024
const PUBLIC_FOLDER = path.resolve("dist")
const FILE_TYPES = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
])

type Answer = {
  status: number
  body?: unknown
  headers?: Record<string, string>
}

type Context = {
  request: IncomingMessage
  query: Record<string, string>
  id: string
  user: User
  token: string
  requestId: string | null
  body: Record<string, unknown>
}

type Handler = (context: Context) => Promise<Answer>

const header = (request: IncomingMessage, name: string) => {
  const value = request.headers[name]
  return Array.isArray(value) ? value[0] : value
}

async function readBody(request: IncomingMessage) {
  const chunks: Buffer[] = []
  let size = 0
  // Leaving this loop early would hang up before the answer is sent, so we
  // read until the end and throw away what is too much.
  for await (const chunk of request) {
    size += chunk.length
    if (size <= MAX_BODY_BYTES) chunks.push(chunk)
  }
  if (size > MAX_BODY_BYTES) throw new Problem(413, "That is too much")
  if (size === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString())
  } catch {
    throw new Problem(400, "This is not valid JSON")
  }
}

function readToken(request: IncomingMessage): string {
  const cookies = (header(request, "cookie") ?? "").split("; ")
  const found = cookies.find((cookie) => cookie.startsWith("session="))
  return found?.slice("session=".length) ?? ""
}

function createCookie(token: string, maxAge: number): string {
  const secure = process.env.SECURE_COOKIE === "true" ? "; Secure" : ""
  return `session=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`
}

const created = (id: number): Answer => ({
  status: 201,
  body: { id },
  headers: { Location: `/api/expenses/${id}` },
})

const publicRoutes = new Map<string, Handler>([
  [
    "POST /api/login",
    async ({ body }) => {
      const { email, password } = readLogin(body)
      const { user, token } = await limitFailures(email.toLowerCase(), () =>
        login(email, password)
      )
      const cookie = createCookie(token, SESSION_DAYS * 24 * 60 * 60)
      return { status: 200, body: user, headers: { "Set-Cookie": cookie } }
    },
  ],
  [
    "POST /api/logout",
    async ({ token }) => {
      await logout(token)
      return { status: 204, headers: { "Set-Cookie": createCookie("", 0) } }
    },
  ],
])

const privateRoutes = new Map<string, Handler>([
  ["GET /api/me", async ({ user }) => ({ status: 200, body: user })],
  [
    "GET /api/totals",
    async ({ user }) => ({
      status: 200,
      body: await totalsByCategory(user.id),
    }),
  ],
  [
    "GET /api/expenses",
    async ({ user, query }) => {
      const category = readText(query.category)
      const sort = readText(query.sort)
      const page = readPage(query)
      const options = { category, sort, ...page }
      return { status: 200, body: await listExpenses(user.id, options) }
    },
  ],
  [
    "POST /api/expenses",
    async ({ user, body, requestId }) =>
      created(await addExpense(user.id, readExpense(body), requestId)),
  ],
  [
    "PATCH /api/expenses/:id",
    async ({ user, id, body }) => {
      await changeAmount(user.id, readId(id), readAmount(body))
      return { status: 204 }
    },
  ],
  [
    "DELETE /api/expenses/:id",
    async ({ user, id }) => {
      await removeExpense(user.id, readId(id))
      return { status: 204 }
    },
  ],
  [
    "POST /api/expenses/:id/again",
    async ({ user, id, requestId }) =>
      created(await repeatExpense(user.id, readId(id), requestId)),
  ],
  [
    "POST /api/expenses/:id/split",
    async ({ user, id, body }) =>
      created(
        await splitExpense(
          user.id,
          readId(id),
          readAmount(body),
          readCategory(body)
        )
      ),
  ],
])

function refuseStrangers(request: IncomingMessage) {
  const isRead = ["GET", "HEAD"].includes(request.method ?? "")
  const site = header(request, "sec-fetch-site") ?? "same-origin"
  if (!isRead && site !== "same-origin") {
    throw new Problem(403, "Only our own page may change something")
  }
}

async function answerApi(request: IncomingMessage, url: URL): Promise<Answer> {
  refuseStrangers(request)
  // "/api/expenses/7/again" becomes "/api/expenses/:id/again" and "7".
  const [, , resource = "", id = "", action] = url.pathname.split("/")
  const pattern = ["/api", resource, id && ":id", action]
    .filter(Boolean)
    .join("/")
  const key = `${request.method} ${pattern}`

  const token = readToken(request)
  const publicRoute = publicRoutes.get(key)
  const user = publicRoute ? undefined : await findUser(token)
  if (!publicRoute && !user) throw new Problem(401, "Please log in")

  const route = publicRoute ?? privateRoutes.get(key)
  if (!route) throw new Problem(404, `There is nothing at ${url.pathname}`)

  return route({
    request,
    query: Object.fromEntries(url.searchParams),
    id,
    user: user ?? { id: 0, email: "" },
    token,
    requestId: readRequestId(header(request, "idempotency-key")),
    body: await readBody(request),
  })
}

async function sendFile(response: ServerResponse, pathname: string) {
  const name = pathname === "/" ? "index.html" : decodeURIComponent(pathname)
  const file = path.join(PUBLIC_FOLDER, name)
  const type = FILE_TYPES.get(path.extname(file))
  const isInside = file.startsWith(PUBLIC_FOLDER + path.sep)
  const isFile =
    isInside && type && (await stat(file).catch(() => null))?.isFile()
  if (!isFile) throw new Problem(404, `There is nothing at ${pathname}`)
  response.writeHead(200, { "Content-Type": type })
  createReadStream(file).pipe(response)
}

function sendError(response: ServerResponse, error: unknown) {
  const isExpected = error instanceof Problem
  if (!isExpected) console.error(error)
  const status = isExpected ? error.status : 500
  const message = isExpected ? error.message : "Something went wrong"
  response.writeHead(status, { "Content-Type": "application/json" })
  response.end(JSON.stringify({ error: message }))
}

export function createPlainServer() {
  return http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", "http://localhost")
      if (!url.pathname.startsWith("/api")) {
        return await sendFile(response, url.pathname)
      }
      const { status, body, headers = {} } = await answerApi(request, url)
      const type = { "Content-Type": "application/json" }
      response.writeHead(
        status,
        body === undefined ? headers : { ...type, ...headers }
      )
      response.end(body === undefined ? undefined : JSON.stringify(body))
    } catch (error) {
      sendError(response, error)
    }
  })
}
