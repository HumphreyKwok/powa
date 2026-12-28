const AMOUNT = /^\d{1,6}(\.\d{1,2})?$/

/** Returns null for everything that is not an amount, such as "about forty". */
export function toCents(text: string): number | null {
  const trimmed = text.trim()
  if (!AMOUNT.test(trimmed)) return null
  const cents = Math.round(Number(trimmed) * 100)
  return cents > 0 ? cents : null
}

export const formatCents = (cents: number) => (cents / 100).toFixed(2)
