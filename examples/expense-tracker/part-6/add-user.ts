import { createInterface } from "node:readline/promises"

import { pool } from "./src/db.ts"
import { createUser } from "./src/users.ts"

const [email] = process.argv.slice(2)
const { stdin: input, stdout: output } = process
const questions = createInterface({ input, output })

try {
  if (!email?.includes("@")) throw new Error("node add-user.ts <email>")
  const password = await questions.question(`Password for ${email}: `)
  await createUser(email, password)
  console.log(`${email} can log in now`)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  questions.close()
  await pool.end()
}
