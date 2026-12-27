import { Problem } from "./problem.ts"

const WINDOW_MS = 15 * 60 * 1000
const MAX_FAILURES = 10
const MAX_KEYS = 10_000

const failures = new Map<string, { count: number; until: number }>()

/** Runs `work`, and refuses to try again after too many failures. */
export async function limitFailures<Result>(
  key: string,
  work: () => Promise<Result>
): Promise<Result> {
  const now = Date.now()
  const past = failures.get(key)
  const current = past && past.until > now ? past.count : 0
  if (current >= MAX_FAILURES) {
    throw new Problem(429, "Too many attempts, try again in 15 minutes")
  }
  try {
    const result = await work()
    failures.delete(key)
    return result
  } catch (error) {
    if (failures.size >= MAX_KEYS) failures.clear()
    failures.set(key, { count: current + 1, until: now + WINDOW_MS })
    throw error
  }
}
