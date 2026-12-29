import "server-only";

import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";

import { getPool } from "./pool";
import * as schema from "./schema";

let database: NodePgDatabase<typeof schema> | undefined;

/** Returns the one Drizzle client, made at the first call. Every query of the app goes through it. */
export function getDatabase(): NodePgDatabase<typeof schema> {
  return (database ??= drizzle(getPool(), { schema }));
}
