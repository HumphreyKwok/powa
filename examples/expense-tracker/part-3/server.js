import { createApp } from "./src/app.js"

const port = Number(process.env.PORT ?? 4000)
const host = process.env.HOST ?? "127.0.0.1"
const app = createApp({ readOnly: process.env.READ_ONLY === "true" })

app.listen(port, host, (error) => {
  if (error) throw error
  console.log(`Listening on http://${host}:${port}`)
})
