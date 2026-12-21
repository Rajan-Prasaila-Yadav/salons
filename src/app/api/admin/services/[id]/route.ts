import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { logActivity } from "@/lib/db";
import { query } from "@/lib/db/pg";
import { serviceUpsertSchema } from "@/lib/validation";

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
    const parsed = serviceUpsertSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid service update fields." },
        { status: 400 }
      );
    }
    const entries = Object.entries(parsed.data).filter(
      ([, v]) => v !== undefined
    );
    if (entries.length === 0) {
      return NextResponse.json({ error: "No fields provided." }, { status: 400 });
    }
    const setClauses = entries.map(([k], i) => `${k} = $${i + 1}`);
    const values = entries.map(([, v]) => v);
    values.push(id);

    const res = await query(
      `UPDATE services SET ${setClauses.join(", ")}, updated_at = NOW()
       WHERE id = $${values.length} RETURNING *`,
      values
    );
    if (res.rowCount === 0) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    await logActivity(session.email, "update_service", "service", id, parsed.data);
    return NextResponse.json({ service: res.rows[0] });
  } catch (err) {
    console.error("PATCH /api/admin/services/[id] error:", err);
    return NextResponse.json(
      { error: "Unable to update service." },
      { status: 500 }
    );
  }
}
