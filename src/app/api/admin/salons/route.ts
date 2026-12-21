import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createAdminSalon, listAdminSalons } from "@/lib/db";
import { salonUpsertSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const salons = await listAdminSalons();
    return NextResponse.json({ salons });
  } catch (err) {
    console.error("GET /api/admin/salons error:", err);
    return NextResponse.json(
      { error: "Unable to load salons." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();
    const parsed = salonUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid salon fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const salon = await createAdminSalon(
      {
        ...parsed.data,
        opening_hours: parsed.data.opening_hours || null,
        source_url: parsed.data.source_url || null,
        demo_note: parsed.data.demo_note || null,
      },
      session.email
    );
    return NextResponse.json({ salon }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/salons error:", err);
    return NextResponse.json(
      { error: "Unable to create salon." },
      { status: 500 }
    );
  }
}
