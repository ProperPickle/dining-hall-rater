// For cleaning up the reviews and users database tables after each test
import { test } from '@playwright/test';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.TEST_DATABASE_URL,
});

export async function clearUsersTable() {
  await pool.query("TRUNCATE TABLE users CASCADE");
}

export async function clearReviewsTable() {
  await pool.query("TRUNCATE TABLE reviews CASCADE");
}

export async function closeDbPool() {
  await pool.end();
}