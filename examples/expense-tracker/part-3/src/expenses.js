import { pool, transaction } from "./db.js"
import { Problem } from "./problem.js"

const SORT_COLUMNS = new Map([
  ["date", "e.spent_on"],
  ["amount", "e.amount_cents"],
])

export async function listExpenses({
  category,
  sort = "date",
  limit = 50,
  offset = 0,
} = {}) {
  const column = SORT_COLUMNS.get(sort)
  if (!column) throw new Problem(400, `Cannot sort by "${sort}"`)

  const { rows } = await pool.query(
    `select e.id, e.spent_on, c.name as category, e.amount_cents, e.note
     from expenses e
     join categories c on c.id = e.category_id
     where $1::text is null or c.name = $1
     order by ${column} desc, e.id desc
     limit $2 offset $3`,
    [category ?? null, limit, offset]
  )
  return rows
}

export async function totalsByCategory() {
  const { rows } = await pool.query(
    `select c.name as category, coalesce(sum(e.amount_cents), 0)::int as amount_cents
     from categories c
     left join expenses e on e.category_id = c.id
     group by c.name
     order by c.name`
  )
  return rows
}

export async function addExpense({ spent_on, amount_cents, category, note }) {
  const { rows } = await pool.query(
    `insert into expenses (spent_on, amount_cents, note, category_id)
     select $1, $2, $3, id from categories where name = $4
     returning id`,
    [spent_on, amount_cents, note ?? null, category]
  )
  if (rows.length === 0)
    throw new Problem(400, `There is no category "${category}"`)
  return rows[0].id
}

export async function changeAmount(id, amountCents) {
  const { rowCount } = await pool.query(
    "update expenses set amount_cents = $1 where id = $2",
    [amountCents, id]
  )
  if (rowCount === 0) throw new Problem(404, `There is no expense ${id}`)
}

export async function removeExpense(id) {
  const { rowCount } = await pool.query("delete from expenses where id = $1", [
    id,
  ])
  if (rowCount === 0) throw new Problem(404, `There is no expense ${id}`)
}

export async function totalCents() {
  const { rows } = await pool.query(
    "select coalesce(sum(amount_cents), 0) as total from expenses"
  )
  return Number(rows[0].total)
}

// Moves a part of one expense into another category.
export async function splitExpense(id, amountCents, category) {
  return transaction(async (client) => {
    const { rows } = await client.query(
      `update expenses set amount_cents = amount_cents - $1
       where id = $2
       returning spent_on`,
      [amountCents, id]
    )
    if (rows.length === 0) throw new Problem(404, `There is no expense ${id}`)

    const added = await client.query(
      `insert into expenses (spent_on, amount_cents, note, category_id)
       select $1, $2, $3, id from categories where name = $4
       returning id`,
      [rows[0].spent_on, amountCents, `split from ${id}`, category]
    )
    if (added.rows.length === 0) {
      throw new Problem(400, `There is no category "${category}"`)
    }
    return added.rows[0].id
  })
}
