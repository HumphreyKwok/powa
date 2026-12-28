/** The three layers of the application, from the top to the bottom. */
export type LayerName = "screen" | "server" | "database"

export type Expense = {
  id: number
  what: string
  cents: number
}

/** One message on its way from the screen, and what the server says to it. */
export type Trip = {
  at: LayerName
  what: string
  amount: string
  reply: string | null
  isRefused: boolean
}
