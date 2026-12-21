import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "./supabase/server";
import { isPostgresConfigured, query } from "./db/pg";

export interface AdminSession {
  email: string;
  fullName: string;
  authUserId: string;
}

/**
 * Verifies the logged-in Supabase Auth session AND checks that the email
 * exists as an active Super Admin in `admin_users`.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return null;
    }

    const email = user.email.toLowerCase();

    if (!isPostgresConfigured()) {
      return null;
    }

    const res = await query<{
      email: string;
      full_name: string;
      role: string;
      is_active: boolean;
    }>(
      `SELECT email, full_name, role, is_active
       FROM admin_users
       WHERE LOWER(email) = $1 AND role = 'super_admin' AND is_active = TRUE
       LIMIT 1`,
      [email]
    );

    if (res.rowCount === 0) {
      return null;
    }

    return {
      email: res.rows[0].email,
      fullName: res.rows[0].full_name,
      authUserId: user.id,
    };
  } catch {
    return null;
  }
}

export async function requireAdminApi(): Promise<
  { session: AdminSession; errorResponse: null } | { session: null; errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Super Admin authentication required." },
        { status: 401 }
      ),
    };
  }
  return { session, errorResponse: null };
}
