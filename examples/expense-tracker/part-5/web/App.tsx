import { useEffect, useState } from "react"

import type { User } from "../src/types.ts"
import { createApi } from "./api.ts"
import { LoginForm } from "./LoginForm.tsx"
import { Tracker } from "./Tracker.tsx"

const api = createApi()

export function App() {
  const [user, setUser] = useState<User | null>(null)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    api
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setIsChecking(false))
  }, [])

  async function logout() {
    await api.logout()
    setUser(null)
  }

  if (isChecking) return <p className="p-6">One moment...</p>
  if (!user) return <LoginForm api={api} onLogin={setUser} />
  return <Tracker api={api} user={user} onLogout={logout} />
}
