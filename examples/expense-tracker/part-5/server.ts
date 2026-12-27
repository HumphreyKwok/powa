import { createApp } from "./src/app.ts"

const port = Number(process.env.PORT ?? 4000)
const host = process.env.HOST ?? "127.0.0.1"
const app = createApp({
  readOnly: process.env.READ_ONLY === "true",
  badNetwork: process.env.BAD_NETWORK === "true",
})

app.listen(port, host, (error) => {
  if (error) throw error
  console.log(`Listening on http://${host}:${port}`)
})
