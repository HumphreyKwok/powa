import { createPlainServer } from "./src/plain.ts"

const port = Number(process.env.PORT ?? 4000)
const host = process.env.HOST ?? "127.0.0.1"
const server = createPlainServer()

server.listen(port, host, () => {
  const address = server.address()
  const actual = typeof address === "object" && address ? address.port : port
  console.log(`Listening on http://${host}:${actual}`)
})
