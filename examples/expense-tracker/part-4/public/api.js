// @ts-check
/** @import { CategoryTotal, Expense, NewExpense } from "../src/types.ts" */

const TIMEOUT_MS = 5000
const MAX_ATTEMPTS = 3

export class ApiError extends Error {
  /**
   * @param {number} status The HTTP status, or 0 when there was no answer.
   * @param {string} message
   */
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/** @param {number} ms */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * @param {string} url
 * @param {RequestInit} options
 * @param {number} attempts
 */
async function fetchPatiently(url, options, attempts) {
  for (let attempt = 1; ; attempt++) {
    try {
      const signal = AbortSignal.timeout(TIMEOUT_MS)
      const response = await fetch(url, { ...options, signal })
      if (response.status < 500 || attempt === attempts) return response
    } catch {
      if (attempt === attempts)
        throw new ApiError(0, "The server did not answer")
    }
    await sleep(500 * 2 ** (attempt - 1) + Math.random() * 200)
  }
}

/** @param {string} baseUrl Empty in a page that comes from the same server. */
export function createApi(baseUrl = "") {
  /**
   * @param {string} method
   * @param {string} path
   * @param {object} [body]
   * @param {string} [requestId]
   */
  async function send(method, path, body, requestId) {
    const headers = new Headers()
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
    /**
     * @param {Record<string, string>} [filter]
     * @returns {Promise<Expense[]>}
     */
    list: (filter = {}) =>
      send("GET", `/expenses?${new URLSearchParams(filter)}`),
    /** @returns {Promise<CategoryTotal[]>} */
    totals: () => send("GET", "/totals"),
    /**
     * @param {NewExpense} expense
     * @param {string} requestId
     * @returns {Promise<{ id: number }>}
     */
    add: (expense, requestId) => send("POST", "/expenses", expense, requestId),
    /** @param {number} id @param {number} amount_cents */
    change: (id, amount_cents) =>
      send("PATCH", `/expenses/${id}`, { amount_cents }),
    /** @param {number} id */
    remove: (id) => send("DELETE", `/expenses/${id}`),
    /**
     * @param {number} id
     * @param {number} amount_cents
     * @param {string} category
     * @returns {Promise<{ id: number }>}
     */
    split: (id, amount_cents, category) =>
      send("POST", `/expenses/${id}/split`, { amount_cents, category }),
  }
}
