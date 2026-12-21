import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getSettings, updateSettings } from "@/lib/db";
import { settingsUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const settings = await getSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("GET /api/admin/settings error:", err);
    return NextResponse.json(
      { error: "Unable to load settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();
    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid settings fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const settings = await updateSettings(parsed.data, session.email);
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("PATCH /api/admin/settings error:", err);
    return NextResponse.json(
      { error: "Unable to update settings." },
      { status: 500 }
    );
  }
}
