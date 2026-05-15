import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const { Pool } = pg;
const {
  DB_HOST,
  DB_PORT,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  APP_NAME
} = process.env;

const pool = new Pool({
  host: DB_HOST,
  port: Number(DB_PORT),
  database: DB_NAME,
  user: DB_USER,
  password: DB_PASSWORD
});

async function initializeDatabase() {
  try {
    await pool.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');
    await pool.query(
      `CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        age INTEGER,
        city VARCHAR(255),
        created_at TIMESTAMP DEFAULT NOW()
      );`
    );
    console.log(`[${APP_NAME}] Connected to database ${DB_NAME}`);
  } catch (error) {
    console.error(`[${APP_NAME}] Database initialization failed: ${error.message}`);
    process.exit(1);
  }
}

initializeDatabase();

export { pool };

