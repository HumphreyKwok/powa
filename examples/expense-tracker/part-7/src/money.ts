export function toCents(text: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    throw new Error(`"${text}" is not an amount, write it like 38 or 38.50`)
  }
  const [whole, cents = ""] = text.split(".")
  return Number(whole) * 100 + Number(cents.padEnd(2, "0"))
}

export function formatCents(cents: number): string {
  return (cents / 100).toFixed(2)
}
