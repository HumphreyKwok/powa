import assert from "node:assert/strict"
import { after, before, test } from "node:test"

import { startApp } from "./app.ts"

let app: Awaited<ReturnType<typeof startApp>>

before(async () => {
  app = await startApp()
})

after(() => app.stop())

test("a user can log in and out", async () => {
  const alice = await app.login("Alice@Example.com")
  assert.equal((await alice("GET", "/api/me")).body.email, "alice@example.com")
  assert.equal((await alice("POST", "/api/logout")).status, 204)
  assert.equal((await alice("GET", "/api/me")).status, 401)
})

test("the cookie cannot be read by a script", async () => {
  const body = { email: "alice@example.com", password: "wrong" }
  const refused = await app.stranger("POST", "/api/login", body)
  assert.equal(refused.status, 401)
  assert.deepEqual(refused.headers.getSetCookie(), [])

  const { PASSWORD: password } = await import("./setup.ts")
  const login = { ...body, password }
  const accepted = await app.stranger("POST", "/api/login", login)
  const [cookie] = accepted.headers.getSetCookie()
  assert.match(cookie, /HttpOnly/)
  assert.match(cookie, /SameSite=Lax/)
})

test("guessing stops after ten attempts", async () => {
  const body = { email: "bob@example.com", password: "a guess" }
  const statuses = []
  for (let i = 0; i < 11; i++) {
    const { status } = await app.stranger("POST", "/api/login", body)
    statuses.push(status)
  }
  assert.deepEqual(statuses, [...Array(10).fill(401), 429])
})
