// Sample data for local work. `npm run db:reset` runs this file after it creates the tables.
// Node runs it directly, without Next.js: import with a relative path and the ".ts" ending, not with "@/".
import { drizzle } from "drizzle-orm/node-postgres";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is missing. Copy .env.example to .env.local.");
}

const database = drizzle(connectionString);

try {
  // There are no tables yet. Insert the sample rows here.
} finally {
  await database.$client.end();
}
