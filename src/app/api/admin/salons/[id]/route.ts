import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { logActivity } from "@/lib/db";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { query } from "@/lib/db/pg";
import { salonUpsertSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = salonUpsertSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid salon update fields." },
        { status: 400 }
      );
    }

    const patch = Object.fromEntries(
      Object.entries(parsed.data).filter(([, v]) => v !== undefined)
    );
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "No fields provided." }, { status: 400 });
    }

    const sb = getSupabaseAdminClient();
    if (sb) {
      const { data, error } = await sb
        .from("salons")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select("*")
        .maybeSingle();
      if (error) {
        throw error;
      }
      if (!data) {
        return NextResponse.json({ error: "Salon not found." }, { status: 404 });
      }
      await logActivity(session.email, "update_salon", "salon", id, patch);
      return NextResponse.json({ salon: data });
    }

    const entries = Object.entries(patch);
    const setClauses = entries.map(([k], i) => `${k} = $${i + 1}`);
    const values = entries.map(([, v]) => v);
    values.push(id);

    const res = await query(
      `UPDATE salons SET ${setClauses.join(", ")}, updated_at = NOW()
       WHERE id = $${values.length} RETURNING *`,
      values
    );
    if (res.rowCount === 0) {
      return NextResponse.json({ error: "Salon not found." }, { status: 404 });
    }
    await logActivity(session.email, "update_salon", "salon", id, patch);
    return NextResponse.json({ salon: res.rows[0] });
  } catch (err) {
    console.error("PATCH /api/admin/salons/[id] error:", err);
    return NextResponse.json(
      { error: "Unable to update salon." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const { id } = await context.params;
    const sb = getSupabaseAdminClient();
    if (sb) {
      const { data, error } = await sb
        .from("salons")
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        return NextResponse.json({ error: "Salon not found." }, { status: 404 });
      }
      await logActivity(session.email, "deactivate_salon", "salon", id, {});
      return NextResponse.json({ ok: true });
    }

    const res = await query(
      `UPDATE salons SET is_active = FALSE, updated_at = NOW() WHERE id = $1 RETURNING id`,
      [id]
    );
    if (res.rowCount === 0) {
      return NextResponse.json({ error: "Salon not found." }, { status: 404 });
    }
    await logActivity(session.email, "deactivate_salon", "salon", id, {});
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/salons/[id] error:", err);
    return NextResponse.json(
      { error: "Unable to deactivate salon." },
      { status: 500 }
    );
  }
}
