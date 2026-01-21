import pkg from "pg";
const { Client } = pkg;
import dotenv from "dotenv";  
dotenv.config();
const DB_NAME = process.env.DB_NAME || "live_code";

export async function ensureDatabaseExists() {
  const client = new Client({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: "postgres",
    port: 5432,
  });

  await client.connect();

  const res = await client.query(
    `SELECT 1 FROM pg_database WHERE datname = $1`,
    [DB_NAME],
  );

  if (res.rowCount === 0) {
    console.log(`Creating database ${DB_NAME}`);
    await client.query(`CREATE DATABASE ${DB_NAME}`);
  }

  await client.end();
}
