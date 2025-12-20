import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export async function query(text, params) {
  const result = await pool.query(text, params);
  return result;
}

export async function healthCheck() {
  const result = await pool.query("select 1 as ok");
  return result.rows[0]?.ok === 1;
}
