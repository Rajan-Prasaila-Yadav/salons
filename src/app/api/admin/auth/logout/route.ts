import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/admin/auth/logout error:", err);
    return NextResponse.json({ ok: true });
  }
}
