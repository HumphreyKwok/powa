import pg from "pg"

// The server that holds the test databases. The tests never touch any database
// they have not created themselves, so your own expenses are safe.
const SERVER_URL =
  process.env.TEST_DATABASE_SERVER ??
  "postgres://powa:powa_local_only@127.0.0.1:5432"

export const TEMPLATE = "powa_test_template"

export const urlOf = (name: string) => `${SERVER_URL}/${name}`

export async function runAsAdmin(...statements: string[]): Promise<void> {
  const client = new pg.Client({ connectionString: urlOf("postgres") })
  await client.connect()
  try {
    for (const statement of statements) await client.query(statement)
  } finally {
    await client.end()
  }
}
