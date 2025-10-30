import dotenv from 'dotenv'
import pkg from 'pg'

dotenv.config()

const { Pool } = pkg

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'master',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password'
})

// Create tables if they don't exist (simple bootstrap for dev)
export async function ensureSchema() {
  const client = await pool.connect()
  try {
    await client.query(`
      create table if not exists users (
        id serial primary key,
        email text unique not null,
        password_hash text not null
      );
      create table if not exists todos (
        id serial primary key,
        text text not null,
        completed boolean not null default false,
        user_id integer not null references users(id) on delete cascade
      );
    `)
  } finally {
    client.release()
  }
}


