import { useState } from "react"

import type { NewExpense, User } from "../src/types.ts"
import type { createApi } from "./api.ts"
import { ExpenseForm } from "./ExpenseForm.tsx"
import { ExpenseList } from "./ExpenseList.tsx"
import { Totals } from "./Totals.tsx"
import { Button, Message } from "./ui.tsx"
import { useExpenses } from "./useExpenses.ts"

type Props = {
  api: ReturnType<typeof createApi>
  user: User
  onLogout: () => void
}

export function Tracker({ api, user, onLogout }: Props) {
  const [category, setCategory] = useState("")
  const [message, setMessage] = useState("")
  const { expenses, totals, problem, refresh } = useExpenses(api, category)

  async function save(expense: NewExpense, requestId: string) {
    await api.add(expense, requestId)
    refresh()
  }

  async function run(work: () => Promise<unknown>) {
    try {
      await work()
      setMessage("")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something is wrong")
    }
    refresh()
  }

  return (
    <main className="mx-auto grid max-w-3xl gap-8 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Expenses</h1>
        <p>{user.email}</p>
        <Button onClick={onLogout}>Log out</Button>
      </header>
      <Totals totals={totals} selected={category} onSelect={setCategory} />
      <ExpenseForm
        categories={totals.map((total) => total.category)}
        onSave={save}
      />
      <section aria-label="Your expenses">
        <Message>{problem || message}</Message>
        <ExpenseList
          expenses={expenses}
          onRepeat={(id) => run(() => api.repeat(id, crypto.randomUUID()))}
          onRemove={(id) => run(() => api.remove(id))}
        />
      </section>
    </main>
  )
}
