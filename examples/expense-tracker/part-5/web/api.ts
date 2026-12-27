import type { CategoryTotal, Expense, NewExpense, User } from "../src/types.ts"

const TIMEOUT_MS = 5000
const MAX_ATTEMPTS = 3

export class ApiError extends Error {
  /** The HTTP status, or 0 when there was no answer. */
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function fetchPatiently(
  url: string,
  options: RequestInit,
  attempts: number
): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const signal = AbortSignal.timeout(TIMEOUT_MS)
      const response = await fetch(url, { ...options, signal })
      if (response.status < 500 || attempt === attempts) return response
    } catch {
      if (attempt === attempts) {
        throw new ApiError(0, "The server did not answer")
      }
    }
    await sleep(500 * 2 ** (attempt - 1) + Math.random() * 200)
  }
}

type Settings = { baseUrl?: string; cookie?: string }

export function createApi({ baseUrl = "", cookie }: Settings = {}) {
  async function send(
    method: string,
    path: string,
    body?: object,
    requestId?: string
  ) {
    const headers = new Headers()
    if (cookie) headers.set("Cookie", cookie)
    if (body) headers.set("Content-Type", "application/json")
    if (requestId) headers.set("Idempotency-Key", requestId)

    // Sending a POST again is only safe when the server can recognise it.
    const attempts = method === "POST" && !requestId ? 1 : MAX_ATTEMPTS
    const response = await fetchPatiently(
      `${baseUrl}/api${path}`,
      { method, headers, body: body && JSON.stringify(body) },
      attempts
    )
    if (response.ok) return response.status === 204 ? null : response.json()

    const answer = await response.json().catch(() => ({}))
    const message = answer.error ?? `The server answered ${response.status}`
    throw new ApiError(response.status, message)
  }

  return {
    me: (): Promise<User> => send("GET", "/me"),
    login: (email: string, password: string): Promise<User> =>
      send("POST", "/login", { email, password }),
    logout: () => send("POST", "/logout"),
    list: (filter: Record<string, string> = {}): Promise<Expense[]> =>
      send("GET", `/expenses?${new URLSearchParams(filter)}`),
    totals: (): Promise<CategoryTotal[]> => send("GET", "/totals"),
    add: (expense: NewExpense, requestId: string): Promise<{ id: number }> =>
      send("POST", "/expenses", expense, requestId),
    repeat: (id: number, requestId: string): Promise<{ id: number }> =>
      send("POST", `/expenses/${id}/again`, undefined, requestId),
    change: (id: number, amount_cents: number) =>
      send("PATCH", `/expenses/${id}`, { amount_cents }),
    remove: (id: number) => send("DELETE", `/expenses/${id}`),
    split: (
      id: number,
      amount_cents: number,
      category: string
    ): Promise<{ id: number }> =>
      send("POST", `/expenses/${id}/split`, { amount_cents, category }),
  }
}
