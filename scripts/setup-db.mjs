import fs from "node:fs";
import path from "node:path";
import pg from "pg";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf("=");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("Error: DATABASE_URL is not set in .env.local or environment.");
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 15000,
});

async function main() {
  const client = await pool.connect();
  try {
    console.log("Connected to PostgreSQL.");
    const migrationFiles = fs
      .readdirSync(path.join(process.cwd(), "supabase/migrations"))
      .filter((f) => f.endsWith(".sql"))
      .sort();
    const seedSql = fs.readFileSync(
      path.join(process.cwd(), "supabase/seed.sql"),
      "utf8"
    );

    for (const file of migrationFiles) {
      console.log(`Applying migration ${file}...`);
      const sql = fs.readFileSync(
        path.join(process.cwd(), "supabase/migrations", file),
        "utf8"
      );
      await client.query(sql);
    }
    console.log("All migrations applied successfully.");

    console.log("Applying seed.sql...");
    await client.query(seedSql);
    console.log("Seed data applied successfully.");

    const counts = await client.query(`
      SELECT 'salons' AS tbl, COUNT(*)::int AS cnt FROM salons
      UNION ALL SELECT 'services', COUNT(*)::int FROM services
      UNION ALL SELECT 'salon_services', COUNT(*)::int FROM salon_services
      UNION ALL SELECT 'settings', COUNT(*)::int FROM settings;
    `);
    console.table(counts.rows);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Database setup failed:", err.message || err);
  process.exit(1);
});
