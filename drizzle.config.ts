import dotenv from "dotenv";
dotenv.config();
import { defineConfig } from "drizzle-kit";

const provider = process.env.DB_PROVIDER || "postgres";

let dbUrl: string;
switch (provider) {
  case "neon":
    dbUrl = process.env.NEON_DATABASE_URL!;
    break;
  case "supabase":
    dbUrl = process.env.SUPABASE_DATABASE_URL!;
    break;
  default:
    dbUrl = process.env.DATABASE_URL!;
}

export default defineConfig({
  schema: "./server/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: dbUrl,
  },
});
