// For cleaning up the reviews and users database tables after each test
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.TEST_DATABASE_URL,
});

export async function clearUsersTable() {
  await pool.query("TRUNCATE TABLE users CASCADE");
  const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM users");
  console.log("users count after truncate:", rows[0].count);
}


export async function clearReviewsTable() {
  await pool.query("TRUNCATE TABLE reviews CASCADE");
}

export async function closeDbPool() {
  await pool.end();
}