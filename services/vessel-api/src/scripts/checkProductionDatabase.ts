import { pool } from "../config/db.js";
import { checkProductionDatabase } from "../config/productionDatabase.js";

try {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL required");
  await checkProductionDatabase();
  console.log("Database connection and required schema checks passed (read-only).");
} catch {
  console.error("Database check failed. Verify DATABASE_URL, TLS/network access, and the existing schema. No records were changed.");
  process.exitCode = 1;
} finally {
  await pool.end();
}
