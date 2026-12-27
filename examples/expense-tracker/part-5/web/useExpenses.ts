import { useEffect, useState } from "react"

import type { CategoryTotal, Expense } from "../src/types.ts"
import type { createApi } from "./api.ts"

export function useExpenses(
  api: ReturnType<typeof createApi>,
  category: string
) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [totals, setTotals] = useState<CategoryTotal[]>([])
  const [problem, setProblem] = useState("")
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let isCurrent = true
    const filter: Record<string, string> = category ? { category } : {}

    Promise.all([api.list(filter), api.totals()])
      .then(([nextExpenses, nextTotals]) => {
        if (!isCurrent) return
        setExpenses(nextExpenses)
        setTotals(nextTotals)
        setProblem("")
      })
      .catch((error: Error) => {
        if (isCurrent) setProblem(error.message)
      })

    return () => {
      isCurrent = false
    }
  }, [api, category, version])

  const refresh = () => setVersion((current) => current + 1)
  return { expenses, totals, problem, refresh }
}
