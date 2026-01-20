import { pool } from "./db.js";

export async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS code_sessions (
      id UUID PRIMARY KEY,
      language VARCHAR(32) NOT NULL,
      source_code TEXT NOT NULL,
      status VARCHAR(16) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await pool.query(`CREATE TABLE IF NOT EXISTS executions (
      id UUID PRIMARY KEY,
      session_id UUID REFERENCES code_sessions(id),
      status VARCHAR(16) NOT NULL,
      stdout TEXT,
      stderr TEXT,
      execution_time_ms INTEGER,
      queued_at TIMESTAMP DEFAULT NOW(),
      started_at TIMESTAMP,
      finished_at TIMESTAMP
    );`);
}
