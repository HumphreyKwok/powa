import { createApp } from "./src/app.ts"
import { pool } from "./src/db.ts"

const port = Number(process.env.PORT ?? 4000)
const host = process.env.HOST ?? "127.0.0.1"
const app = createApp({
  readOnly: process.env.READ_ONLY === "true",
  badNetwork: process.env.BAD_NETWORK === "true",
})

// With PORT=0 the system picks a free port, so we have to ask which one it was.
const server = app.listen(port, host, (error) => {
  if (error) throw error
  const address = server.address()
  const actual = typeof address === "object" && address ? address.port : port
  console.log(`Listening on http://${host}:${actual}`)
})

// Docker says SIGTERM before it pulls the plug. Finish what has been started.
process.on("SIGTERM", () => {
  server.close(() => pool.end())
})
