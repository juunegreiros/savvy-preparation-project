import "server-only";

import { Pool } from "pg";

declare global {
  var databasePool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is missing. Copy .env.example to .env.local.");
  }
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 5_000 });
  // Without this listener, Node stops the server when the database restarts.
  pool.on("error", (error) => console.error("Database connection lost:", error.message));
  return pool;
}

/**
 * Returns the one pool of database connections, made at the first call.
 * It is on globalThis because the dev server runs this file again after each change.
 */
export function getPool(): Pool {
  return (globalThis.databasePool ??= createPool());
}
