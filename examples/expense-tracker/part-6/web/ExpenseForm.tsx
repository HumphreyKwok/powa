import { useState } from "react"
import type { FormEvent } from "react"

import { toCents } from "../src/money.ts"
import type { NewExpense } from "../src/types.ts"
import { Button, Field, Message, Select } from "./ui.tsx"

const EMPTY = { spent_on: "", category: "", amount: "", note: "" }

type Props = {
  categories: string[]
  onSave: (expense: NewExpense, requestId: string) => Promise<void>
}

export function ExpenseForm({ categories, onSave }: Props) {
  const [values, setValues] = useState(EMPTY)
  const [requestId, setRequestId] = useState(() => crypto.randomUUID())
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState("")

  const change = (name: keyof typeof EMPTY) => ({
    value: values[name],
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
  })

  async function submit(event: FormEvent) {
    event.preventDefault()
    setIsSaving(true)
    setMessage("")
    try {
      const { spent_on, category, note } = values
      const amount_cents = toCents(values.amount)
      await onSave(
        { spent_on, category, amount_cents, note: note || null },
        requestId
      )
      setValues({ ...EMPTY, spent_on, category })
      setRequestId(crypto.randomUUID())
      setMessage("Saved")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something is wrong")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Date" type="date" required {...change("spent_on")} />
      <Select label="Category" required {...change("category")}>
        <option value="">Choose one</option>
        {categories.map((category) => (
          <option key={category}>{category}</option>
        ))}
      </Select>
      <Field
        label="Amount"
        inputMode="decimal"
        required
        {...change("amount")}
      />
      <Field label="Note" {...change("note")} />
      <Button disabled={isSaving}>{isSaving ? "Saving..." : "Save"}</Button>
      <Message>{message}</Message>
    </form>
  )
}
