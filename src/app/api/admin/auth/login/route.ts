import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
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

    if (!isPostgresConfigured()) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Database connection is not configured." },
        { status: 500 }
      );
    }

    const adminCheck = await query(
      `SELECT id, email, full_name FROM admin_users
       WHERE LOWER(email) = $1 AND role = 'super_admin' AND is_active = TRUE
       LIMIT 1`,
      [data.user.email.toLowerCase()]
    );

    if (adminCheck.rowCount === 0) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "This account is not authorized as a Super Admin." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      admin: {
        email: adminCheck.rows[0].email,
        full_name: adminCheck.rows[0].full_name,
      },
    });
  } catch (err) {
    console.error("POST /api/admin/auth/login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
