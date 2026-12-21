import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { isPostgresConfigured, query } from "@/lib/db/pg";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase authentication is not configured." },
        { status: 500 }
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user || !data.user.email) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    let adminRow: { email: string; full_name: string } | null = null;
    const sbAdmin = getSupabaseAdminClient();
    if (sbAdmin) {
      const { data: row } = await sbAdmin
        .from("admin_users")
        .select("id, email, full_name")
        .ilike("email", data.user.email)
        .eq("role", "super_admin")
        .eq("is_active", true)
        .maybeSingle();
      if (row) {
        adminRow = {
          email: String(row.email),
          full_name: String(row.full_name),
        };
      }
    } else if (isPostgresConfigured()) {
      const adminCheck = await query(
        `SELECT id, email, full_name FROM admin_users
         WHERE LOWER(email) = $1 AND role = 'super_admin' AND is_active = TRUE
         LIMIT 1`,
        [data.user.email.toLowerCase()]
      );
      if (adminCheck.rowCount && adminCheck.rows[0]) {
        adminRow = {
          email: String(adminCheck.rows[0].email),
          full_name: String(adminCheck.rows[0].full_name),
        };
      }
    } else {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Database connection is not configured." },
        { status: 500 }
      );
    }

    if (!adminRow) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "This account is not authorized as a Super Admin." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      admin: adminRow,
    });
  } catch (err) {
    console.error("POST /api/admin/auth/login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
