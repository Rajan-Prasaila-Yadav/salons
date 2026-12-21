import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { listAdminBookings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const sp = request.nextUrl.searchParams;
    const bookings = await listAdminBookings({
      search: sp.get("search") || undefined,
      status: sp.get("status") || undefined,
      mode: sp.get("mode") || undefined,
    });
    return NextResponse.json({ bookings });
  } catch (err) {
    console.error("GET /api/admin/bookings error:", err);
    return NextResponse.json(
      { error: "Unable to load bookings." },
      { status: 500 }
    );
  }
}
