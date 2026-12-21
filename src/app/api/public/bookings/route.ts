import { NextResponse } from "next/server";
import { createBooking } from "@/lib/db";
import { bookingCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = bookingCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted fields and try again.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { booking, storage_mode } = await createBooking(parsed.data);

    // Return ONLY non-sensitive booking confirmation summary (no customer PII leaked in URLs)
    return NextResponse.json(
      {
        booking: {
          reference_code: booking.reference_code,
          salon_name: booking.salon_name,
          preferred_date: booking.preferred_date,
          preferred_time: booking.preferred_time,
          service_mode: booking.service_mode,
          customer_count: booking.customer_count,
          service_subtotal_npr: booking.service_subtotal_npr,
          travel_fee_npr: booking.travel_fee_npr,
          total_price_npr: booking.total_price_npr,
          status: booking.status,
          payment_method: booking.payment_method,
          is_demo: booking.is_demo,
          items: (booking.items || []).map((i) => ({
            service_name: i.service_name,
            unit_price_npr: i.unit_price_npr,
            quantity: i.quantity,
          })),
        },
        storage_mode,
      },
      { status: 201 }
    );
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Unable to submit your booking request. Please try again.";
    console.error("POST /api/public/bookings error:", msg);
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
