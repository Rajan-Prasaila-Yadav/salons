import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";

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
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const email = process.argv[2] || process.env.ADMIN_EMAIL;
const password = process.argv[3] || process.env.ADMIN_PASSWORD;
const fullName = process.argv[4] || process.env.ADMIN_NAME || "Super Admin";

if (!email || !password) {
  console.error(
    "Usage: node scripts/create-admin.mjs <email> <password> [fullName]"
  );
  process.exit(1);
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const databaseUrl = process.env.DATABASE_URL;

async function main() {
  let authUserId = null;

  if (supabaseUrl && serviceRoleKey) {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, role: "super_admin" },
    });
    if (error) {
      if (error.message.toLowerCase().includes("already")) {
        const { data: listData } = await supabase.auth.admin.listUsers();
        const existing = listData?.users?.find((u) => u.email === email);
        authUserId = existing?.id || null;
        console.log("Auth user already exists:", email);
      } else {
        throw error;
      }
    } else {
      authUserId = data.user.id;
      console.log("Created Supabase Auth user:", email);
    }
  } else {
    console.log(
      "SUPABASE_SERVICE_ROLE_KEY not provided — register/confirm this user manually in Supabase Auth Dashboard, then this script links the email into admin_users."
    );
  }

  if (!databaseUrl) {
    console.error("DATABASE_URL is missing in .env.local.");
    process.exit(1);
  }

  const pool = new pg.Pool({
    connectionString: databaseUrl,
    ssl: { rejectUnauthorized: false },
  });
  try {
    await pool.query(
      `INSERT INTO admin_users (auth_user_id, email, full_name, role, is_active)
       VALUES ($1, $2, $3, 'super_admin', TRUE)
       ON CONFLICT (email) DO UPDATE
       SET auth_user_id = COALESCE(EXCLUDED.auth_user_id, admin_users.auth_user_id),
           full_name = EXCLUDED.full_name,
           is_active = TRUE,
           updated_at = NOW();`,
      [authUserId, email.toLowerCase(), fullName]
    );
    console.log(`Linked Super Admin record in admin_users: ${email}`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Failed to create Super Admin:", err.message || err);
  process.exit(1);
});
