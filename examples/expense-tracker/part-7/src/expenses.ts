import { pool, transaction } from "./db.ts"
import { Problem } from "./problem.ts"
import type { CategoryTotal, Expense, NewExpense } from "./types.ts"

const SORT_COLUMNS = new Map([
  ["date", "e.spent_on"],
  ["amount", "e.amount_cents"],
])

type ListOptions = {
  category?: string
  sort?: string
  limit?: number
  offset?: number
}

export async function listExpenses(
  userId: number,
  { category, sort = "date", limit = 50, offset = 0 }: ListOptions = {}
): Promise<Expense[]> {
  const column = SORT_COLUMNS.get(sort)
  if (!column) throw new Problem(400, `Cannot sort by "${sort}"`)

  const { rows } = await pool.query<Expense>(
    `select e.id, e.spent_on, c.name as category, e.amount_cents, e.note
     from expenses e
     join categories c on c.id = e.category_id
     where e.user_id = $1 and ($2::text is null or c.name = $2)
     order by ${column} desc, e.id desc
     limit $3 offset $4`,
    [userId, category ?? null, limit, offset]
  )
  return rows
}

export async function totalsByCategory(
  userId: number
): Promise<CategoryTotal[]> {
  const { rows } = await pool.query<CategoryTotal>(
    `select c.name as category, coalesce(sum(e.amount_cents), 0)::int as amount_cents
     from categories c
     left join expenses e on e.category_id = c.id and e.user_id = $1
     group by c.name
     order by c.name`,
    [userId]
  )
  return rows
}

// The same request id always leads to the same expense, however often it comes.
export async function addExpense(
  userId: number,
  { spent_on, amount_cents, category, note }: NewExpense,
  requestId: string | null = null
): Promise<number> {
  const { rows } = await pool.query<{ id: number }>(
    `insert into expenses
       (spent_on, amount_cents, note, category_id, request_id, user_id)
     select $1, $2, $3, id, $5, $6 from categories where name = $4
     on conflict (request_id) do update set request_id = excluded.request_id
     returning id`,
    [spent_on, amount_cents, note ?? null, category, requestId, userId]
  )
  const [added] = rows
  if (!added) throw new Problem(400, `There is no category "${category}"`)
  return added.id
}

// Buys the same thing again, today.
export async function repeatExpense(
  userId: number,
  id: number,
  requestId: string | null = null
): Promise<number> {
  const { rows } = await pool.query<{ id: number }>(
    `insert into expenses
       (spent_on, amount_cents, note, category_id, request_id, user_id)
     select current_date, amount_cents, note, category_id, $3, user_id
     from expenses where id = $1 and user_id = $2
     on conflict (request_id) do update set request_id = excluded.request_id
     returning id`,
    [id, userId, requestId]
  )
  const [added] = rows
  if (!added) throw new Problem(404, `There is no expense ${id}`)
  return added.id
}

export async function changeAmount(
  userId: number,
  id: number,
  amountCents: number
): Promise<void> {
  const { rowCount } = await pool.query(
    `update expenses set amount_cents = $1
     where id = $2 and user_id = $3`,
    [amountCents, id, userId]
  )
  if (rowCount === 0) throw new Problem(404, `There is no expense ${id}`)
}

export async function removeExpense(userId: number, id: number): Promise<void> {
  const { rowCount } = await pool.query(
    "delete from expenses where id = $1 and user_id = $2",
    [id, userId]
  )
  if (rowCount === 0) throw new Problem(404, `There is no expense ${id}`)
}

// Moves a part of one expense into another category.
export async function splitExpense(
  userId: number,
  id: number,
  amountCents: number,
  category: string
): Promise<number> {
  return transaction(async (client) => {
    const { rows } = await client.query(
      `update expenses set amount_cents = amount_cents - $1
       where id = $2 and user_id = $3 and amount_cents > $1
       returning spent_on`,
      [amountCents, id, userId]
    )
    if (rows.length === 0) {
      throw new Problem(400, `There is no expense ${id} above that amount`)
    }

    const added = await client.query(
      `insert into expenses (spent_on, amount_cents, note, category_id, user_id)
       select $1, $2, $3, id, $5 from categories where name = $4
       returning id`,
      [rows[0].spent_on, amountCents, `split from ${id}`, category, userId]
    )
    if (added.rows.length === 0) {
      throw new Problem(400, `There is no category "${category}"`)
    }
    return added.rows[0].id
  })
}
