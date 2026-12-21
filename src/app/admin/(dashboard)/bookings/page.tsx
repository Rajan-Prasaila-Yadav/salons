import { listAdminBookings } from "@/lib/db";
import { BookingsAdminClient } from "@/components/admin/bookings-admin-client";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const bookings = await listAdminBookings();
  return <BookingsAdminClient initialBookings={bookings} />;
}
