import { Pool } from "@neondatabase/serverless";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

let pool: Pool | undefined;
let dbInstance: NeonDatabase<typeof schema> | undefined;

/**
 * Returns a Drizzle client backed by Neon's WebSocket Pool, which supports
 * multi-step interactive transactions (`db.transaction`).
 * Lazy so builds and `/api/health` do not require DATABASE_URL.
 */
export function getDb(): NeonDatabase<typeof schema> {
  if (dbInstance) {
    return dbInstance;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set.");
  }

  pool = new Pool({ connectionString });
  dbInstance = drizzle({ client: pool, schema });
  return dbInstance;
}
