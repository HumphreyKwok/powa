import { spawn } from "node:child_process"
import { randomBytes } from "node:crypto"
import { once } from "node:events"

import { runAsAdmin, TEMPLATE, urlOf } from "./database.ts"
import { PASSWORD } from "./setup.ts"

type Answer = { status: number; body: any; headers: Headers }
type Options = { headers?: Record<string, string>; raw?: string }

export type Client = (
  method: string,
  path: string,
  body?: unknown,
  options?: Options
) => Promise<Answer>

// Starts a real server with a database of its own.
export async function startApp() {
  const name = `powa_test_${randomBytes(6).toString("hex")}`
  await runAsAdmin(`create database ${name} template ${TEMPLATE}`)

  const server = spawn(
    process.execPath,
    [process.env.SERVER_FILE ?? "server.ts"],
    {
      env: { ...process.env, PORT: "0", DATABASE_URL: urlOf(name) },
      stdio: ["ignore", "pipe", "inherit"],
    }
  )
  const [line] = await once(server.stdout, "data")
  const baseUrl = String(line).match(/http:\S+/)?.[0]
  if (!baseUrl) throw new Error(`The server did not start: ${line}`)

  const createClient =
    (cookie = ""): Client =>
    async (method, path, body, { headers = {}, raw } = {}) => {
      const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: { "Content-Type": "application/json", cookie, ...headers },
        body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
      })
      const text = await response.text()
      return {
        status: response.status,
        body: text ? JSON.parse(text) : null,
        headers: response.headers,
      }
    }

  async function login(email: string): Promise<Client> {
    const answer = await createClient()("POST", "/api/login", {
      email,
      password: PASSWORD,
    })
    const [cookie = ""] = answer.headers.getSetCookie()
    return createClient(cookie.split(";")[0])
  }

  async function stop() {
    server.kill()
    await once(server, "exit")
    await runAsAdmin(`drop database ${name} with (force)`)
  }

  return { stranger: createClient(), login, stop }
}
