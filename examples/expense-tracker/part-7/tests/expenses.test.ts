import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { after, before, test } from "node:test"

import { startApp } from "./app.ts"
import type { Client } from "./app.ts"

const COFFEE = {
  spent_on: "2027-03-03",
  category: "coffee",
  amount_cents: 3800,
  note: "O'Brien",
}

let app: Awaited<ReturnType<typeof startApp>>
let alice: Client
let bob: Client

before(async () => {
  app = await startApp()
  alice = await app.login("alice@example.com")
  bob = await app.login("bob@example.com")
})

after(() => app.stop())

async function add(client: Client, changes = {}): Promise<number> {
  const { status, body } = await client("POST", "/api/expenses", {
    ...COFFEE,
    ...changes,
  })
  assert.equal(status, 201)
  return body.id
}

async function find(client: Client, id: number) {
  const { body } = await client("GET", "/api/expenses?limit=100")
  return body.find((expense: { id: number }) => expense.id === id)
}

test("a saved expense comes back unchanged", async () => {
  const id = await add(alice)
  assert.deepEqual(await find(alice, id), { id, ...COFFEE })
})

test("a changed amount is saved", async () => {
  const id = await add(alice)
  const path = `/api/expenses/${id}`
  const answer = await alice("PATCH", path, { amount_cents: 4050 })
  assert.equal(answer.status, 204)
  assert.equal((await find(alice, id)).amount_cents, 4050)
})

test("a deleted expense is gone, and only this one", async () => {
  const [id, other] = [await add(alice), await add(alice)]
  const first = await alice("DELETE", `/api/expenses/${id}`)
  assert.equal(first.status, 204)
  assert.equal(await find(alice, id), undefined)
  assert.ok(await find(alice, other))

  const second = await alice("DELETE", `/api/expenses/${id}`)
  assert.equal(second.status, 404)
})

test("nobody can touch the expenses of somebody else", async () => {
  const id = await add(alice)
  const path = `/api/expenses/${id}`
  const amount = { amount_cents: 1 }
  const split = { amount_cents: 1, category: "food" }

  assert.equal(await find(bob, id), undefined)
  assert.equal((await bob("PATCH", path, amount)).status, 404)
  assert.equal((await bob("DELETE", path)).status, 404)
  assert.equal((await bob("POST", `${path}/again`)).status, 404)
  assert.equal((await bob("POST", `${path}/split`, split)).status, 400)
  assert.deepEqual(await find(alice, id), { id, ...COFFEE })
})

test("a stranger gets nothing", async () => {
  for (const path of ["/api/me", "/api/expenses", "/api/totals"]) {
    assert.equal((await app.stranger("GET", path)).status, 401)
  }
  const answer = await app.stranger("POST", "/api/expenses", COFFEE)
  assert.equal(answer.status, 401)
})

test("the same request id is the same expense", async () => {
  const headers = { "Idempotency-Key": randomUUID() }
  const save = () => alice("POST", "/api/expenses", COFFEE, { headers })
  const [first, second] = await Promise.all([save(), save()])
  assert.equal(first.status, 201)
  assert.equal(second.body.id, first.body.id)
})

test("a split keeps the total", async () => {
  const total = async () => {
    const { body } = await alice("GET", "/api/totals")
    return body.reduce(
      (sum: number, t: { amount_cents: number }) => sum + t.amount_cents,
      0
    )
  }
  const id = await add(alice, { category: "food", amount_cents: 21800 })
  const before = await total()
  const path = `/api/expenses/${id}/split`

  const good = { amount_cents: 3800, category: "coffee" }
  assert.equal((await alice("POST", path, good)).status, 201)
  assert.equal((await find(alice, id)).amount_cents, 18000)

  const noSuchCategory = { amount_cents: 100, category: "tea" }
  assert.equal((await alice("POST", path, noSuchCategory)).status, 400)
  const tooMuch = { amount_cents: 99999, category: "coffee" }
  assert.equal((await alice("POST", path, tooMuch)).status, 400)
  assert.equal((await find(alice, id)).amount_cents, 18000)
  assert.equal(await total(), before)
})

test("the newest expense comes first, one page at a time", async () => {
  await add(bob, { spent_on: "2027-01-01", note: "old" })
  await add(bob, { spent_on: "2027-03-01", note: "new" })
  await add(bob, { spent_on: "2027-02-01", note: "middle", category: "food" })
  const notes = async (query: string) => {
    const { body } = await bob("GET", `/api/expenses${query}`)
    return body.map((expense: { note: string }) => expense.note)
  }
  assert.deepEqual(await notes(""), ["new", "middle", "old"])
  assert.deepEqual(await notes("?limit=1&offset=1"), ["middle"])
  assert.deepEqual(await notes("?category=coffee"), ["new", "old"])
})

test("nonsense is refused with a reason", async () => {
  const wrong = [
    { amount_cents: 0 },
    { amount_cents: 38.5 },
    { amount_cents: "3800" },
    { spent_on: "2027-02-31" },
    { spent_on: undefined },
    { category: "tea" },
    { note: 5 },
  ]
  for (const changes of wrong) {
    const body = { ...COFFEE, ...changes }
    const answer = await alice("POST", "/api/expenses", body)
    assert.equal(answer.status, 400, JSON.stringify(changes))
    assert.ok(answer.body.error)
  }
  for (const query of ["?limit=0", "?limit=101", "?sort=note"]) {
    const answer = await alice("GET", `/api/expenses${query}`)
    assert.equal(answer.status, 400, query)
  }
})

test("a broken request gets an answer, not a crash", async () => {
  const raw = '{"spent_on": '
  const broken = await alice("POST", "/api/expenses", undefined, { raw })
  assert.equal(broken.status, 400)

  const huge = JSON.stringify({ ...COFFEE, note: "x".repeat(200_000) })
  const large = await alice("POST", "/api/expenses", undefined, { raw: huge })
  assert.equal(large.status, 413)

  assert.equal((await alice("GET", "/api/coffee")).status, 404)
  assert.equal((await alice("DELETE", "/api/expenses/abc")).status, 404)
  assert.equal((await alice("GET", "/api/me")).status, 200)
})

test("a page from somewhere else cannot change anything", async () => {
  const headers = { "Sec-Fetch-Site": "cross-site" }
  const id = await add(alice)
  const path = `/api/expenses/${id}/again`
  const answer = await alice("POST", path, undefined, { headers })
  assert.equal(answer.status, 403)
})
