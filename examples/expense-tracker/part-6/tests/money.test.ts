import assert from "node:assert/strict"
import { test } from "node:test"

import { formatCents, toCents } from "../src/money.ts"

test("an amount becomes cents without losing one", () => {
  assert.equal(toCents("38"), 3800)
  assert.equal(toCents("38.5"), 3850)
  assert.equal(toCents("1.10"), 110)
  assert.equal(toCents("19.99"), 1999)
  assert.equal(toCents("0.07"), 7)
})

test("everything that is not an amount is refused", () => {
  for (const text of ["", "about forty", "-5", "38.505", "1,000", "1e3"]) {
    assert.throws(() => toCents(text), /is not an amount/, text)
  }
})

test("every amount survives the way there and back", () => {
  for (let cents = 0; cents <= 10_000; cents++) {
    assert.equal(toCents(formatCents(cents)), cents)
  }
})
