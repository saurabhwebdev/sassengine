import dotenv from "dotenv";
dotenv.config();

import { migrate } from "drizzle-orm/node-postgres/migrator";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

async function main() {
  const provider = process.env.DB_PROVIDER || "postgres";
  let connectionString: string;

  switch (provider) {
    case "neon":
      connectionString = process.env.NEON_DATABASE_URL!;
      break;
    case "supabase":
      connectionString = process.env.SUPABASE_DATABASE_URL!;
      break;
    default:
      connectionString = process.env.DATABASE_URL!;
  }

  const pool = new pg.Pool({
    connectionString,
    ssl: provider !== "postgres" ? { rejectUnauthorized: false } : undefined,
  });

  const db = drizzle(pool);
  console.log(`Running migrations for provider: ${provider}`);
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migrations complete!");
  await pool.end();
}

main().catch(console.error);
