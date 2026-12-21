import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { listAdminBookings } from "@/lib/db";
import { csvEscape } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const bookings = await listAdminBookings();
    const header = [
      "Reference Code",
      "Customer Name",
      "Mobile Number",
      "Email",
      "Salon",
      "Services",
      "Service Mode",
      "Preferred Date",
      "Preferred Time",
      "Customers",
      "Address",
      "Subtotal (NPR)",
      "Travel Fee (NPR)",
      "Total (NPR)",
      "Payment Status",
      "Booking Status",
      "Admin Notes",
      "Created At",
    ].join(",");

    const rows = bookings.map((b) =>
      [
        b.reference_code,
        b.customer_name || "",
        b.customer_mobile ? `+977${b.customer_mobile}` : "",
        b.customer_email || "",
        b.salon_name || "",
        (b.items || []).map((i) => i.service_name).join("; "),
        b.service_mode === "home_service" ? "Home Service" : "Visit Salon",
        b.preferred_date,
        b.preferred_time,
        b.customer_count,
        `${b.complete_address}, ${b.area_tole}, Ward ${b.ward_number}, ${b.municipality}, ${b.district}`,
        b.service_subtotal_npr,
        b.travel_fee_npr,
        b.total_price_npr,
        b.payment_status,
        b.status,
        b.admin_notes || "",
        b.created_at,
      ]
        .map(csvEscape)
        .join(",")
    );

    const csv = [header, ...rows].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="con-nect-bookings.csv"`,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/bookings/export error:", err);
    return NextResponse.json(
      { error: "Unable to export bookings." },
      { status: 500 }
    );
  }
}
