import { createHash, randomBytes } from "node:crypto"

import { pool, transaction } from "./db.ts"
import { hashPassword, isPassword } from "./passwords.ts"
import { Problem } from "./problem.ts"
import type { User } from "./types.ts"

export const SESSION_DAYS = 30
const MIN_PASSWORD_LENGTH = 12

// Checked when the email is unknown, so both cases take the same time.
const NOBODY = await hashPassword(randomBytes(16).toString("hex"))

// The database only knows the hash, so a stolen copy of it opens no session.
const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex")

// Expenses from the time before there were users go to the first one.
export async function createUser(
  email: string,
  password: string
): Promise<number> {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Problem(400, `Use at least ${MIN_PASSWORD_LENGTH} characters`)
  }
  const hash = await hashPassword(password)
  return transaction(async (client) => {
    const { rows } = await client.query<{ id: number }>(
      "insert into users (email, password_hash) values ($1, $2) returning id",
      [email, hash]
    )
    const { id } = rows[0]
    await client.query(
      "update expenses set user_id = $1 where user_id is null",
      [id]
    )
    return id
  })
}

export async function login(
  email: string,
  password: string
): Promise<{ user: User; token: string }> {
  const { rows } = await pool.query<User & { password_hash: string }>(
    "select id, email, password_hash from users where lower(email) = lower($1)",
    [email]
  )
  const [found] = rows
  const isCorrect = await isPassword(password, found?.password_hash ?? NOBODY)
  if (!found || !isCorrect) throw new Problem(401, "Wrong email or password")

  const token = randomBytes(32).toString("base64url")
  await pool.query(
    `insert into sessions (token_hash, user_id, expires_at)
     values ($1, $2, now() + make_interval(days => $3))`,
    [hashToken(token), found.id, SESSION_DAYS]
  )
  return { user: { id: found.id, email: found.email }, token }
}

export async function findUser(token: string): Promise<User | undefined> {
  const { rows } = await pool.query<User>(
    `select u.id, u.email
     from sessions s
     join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)]
  )
  return rows[0]
}

export async function logout(token: string): Promise<void> {
  await pool.query("delete from sessions where token_hash = $1", [
    hashToken(token),
  ])
}
