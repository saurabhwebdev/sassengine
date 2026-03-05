import dotenv from "dotenv";
dotenv.config();

import { drizzle } from "drizzle-orm/node-postgres";
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import pg from "pg";
import * as schema from "./schema";

const provider = process.env.DB_PROVIDER || "postgres";

export function getDb() {
  switch (provider) {
    case "neon": {
      const sql = neon(process.env.NEON_DATABASE_URL!);
      return drizzleNeon(sql, { schema });
    }
    case "supabase": {
      const pool = new pg.Pool({
        connectionString: process.env.SUPABASE_DATABASE_URL,
        ssl: { rejectUnauthorized: false },
      });
      return drizzle(pool, { schema });
    }
    case "postgres":
    default: {
      const pool = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
      });
      return drizzle(pool, { schema });
    }
  }
}

export const db = getDb();
export type DbClient = typeof db;
