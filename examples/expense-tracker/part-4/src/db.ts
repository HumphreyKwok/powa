import pg from "pg"

// A date has no time and no time zone, so we keep the text PostgreSQL sends.
pg.types.setTypeParser(pg.types.builtins.DATE, (text) => text)

export const pool = new pg.Pool({
  connectionString:
    process.env.DATABASE_URL ??
    "postgres://powa:powa_local_only@127.0.0.1:5432/powa",
})

// An idle connection can break at any time, and without this line the error
// would end the whole program.
pool.on("error", (error) => console.error("Lost a connection:", error.message))

// Everything inside `work` is saved together, or not at all.
export async function transaction<Result>(
  work: (client: pg.PoolClient) => Promise<Result>
): Promise<Result> {
  const client = await pool.connect()
  try {
    await client.query("begin")
    const result = await work(client)
    await client.query("commit")
    return result
  } catch (error) {
    await client.query("rollback")
    throw error
  } finally {
    client.release()
  }
}
