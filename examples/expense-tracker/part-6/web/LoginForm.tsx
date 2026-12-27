import { useState } from "react"
import type { FormEvent } from "react"

import type { User } from "../src/types.ts"
import type { createApi } from "./api.ts"
import { Button, Field, Message } from "./ui.tsx"

type Props = {
  api: ReturnType<typeof createApi>
  onLogin: (user: User) => void
}

export function LoginForm({ api, onLogin }: Props) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")

  async function submit(event: FormEvent) {
    event.preventDefault()
    try {
      onLogin(await api.login(email, password))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something is wrong")
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-6 text-2xl font-bold">Expenses</h1>
      <form onSubmit={submit} className="grid gap-4">
        <Field
          label="Email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button>Log in</Button>
        <Message>{message}</Message>
      </form>
    </main>
  )
}
