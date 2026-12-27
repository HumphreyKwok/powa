import { execFileSync } from "node:child_process"

import { runAsAdmin, TEMPLATE, urlOf } from "./database.ts"

export const PASSWORD = "correct horse battery staple"

// Runs once before all tests: one database with all tables and two users.
export async function globalSetup() {
  await runAsAdmin(
    `drop database if exists ${TEMPLATE} with (force)`,
    `create database ${TEMPLATE}`
  )
  const env = { ...process.env, DATABASE_URL: urlOf(TEMPLATE) }
  execFileSync(process.execPath, ["migrate.ts"], { env })
  for (const email of ["alice@example.com", "bob@example.com"]) {
    const input = `${PASSWORD}\n`
    execFileSync(process.execPath, ["add-user.ts", email], { env, input })
  }
}

export async function globalTeardown() {
  await runAsAdmin(`drop database if exists ${TEMPLATE} with (force)`)
}
