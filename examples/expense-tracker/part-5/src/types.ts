// The shape of the data that travels between the server and its clients.
export type Expense = {
  id: number
  spent_on: string
  category: string
  amount_cents: number
  note: string | null
}

export type NewExpense = {
  spent_on: string
  category: string
  amount_cents: number
  note?: string | null
}

export type CategoryTotal = {
  category: string
  amount_cents: number
}

export type User = {
  id: number
  email: string
}
