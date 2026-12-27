import { readdir, readFile } from "node:fs/promises"

import { pool, transaction } from "./src/db.ts"

const FOLDER = new URL("./migrations/", import.meta.url)

async function migrate() {
  await pool.query(
    `create table if not exists migrations (
       name text primary key,
       applied_at timestamptz not null default now()
     )`
  )
  const { rows } = await pool.query("select name from migrations")
  const applied = new Set(rows.map((row) => row.name))

  const files = (await readdir(FOLDER)).filter((file) => file.endsWith(".sql"))
  const waiting = files.sort().filter((file) => !applied.has(file))

  for (const file of waiting) {
    const sql = await readFile(new URL(file, FOLDER), "utf8")
    await transaction(async (client) => {
      await client.query(sql)
      await client.query("insert into migrations (name) values ($1)", [file])
    })
    console.log(`Applied ${file}`)
  }
  if (waiting.length === 0) console.log("Nothing to do")
}

try {
  await migrate()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await pool.end()
}
