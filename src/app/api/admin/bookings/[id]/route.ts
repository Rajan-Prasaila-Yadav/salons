import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { updateAdminBooking } from "@/lib/db";
import { bookingUpdateSchema } from "@/lib/validation";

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
    const parsed = bookingUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const updated = await updateAdminBooking(id, parsed.data, session.email);
    if (!updated) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    return NextResponse.json({ booking: updated });
  } catch (err) {
    console.error("PATCH /api/admin/bookings/[id] error:", err);
    return NextResponse.json(
      { error: "Unable to update booking." },
      { status: 500 }
    );
  }
}
