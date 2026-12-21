import Link from "next/link";
import { getOverviewMetrics } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BOOKING_STATUS_COLORS,
  BOOKING_STATUS_LABELS,
} from "@/lib/constants";
import { formatNPR, formatReadableDate, formatTime12h } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const m = await getOverviewMetrics();

  const stats = [
    { label: "Total Booking Requests", value: m.total_bookings },
    { label: "Pending Bookings", value: m.pending_bookings },
    { label: "Confirmed Bookings", value: m.confirmed_bookings },
    { label: "Today's Appointments", value: m.todays_appointments },
    { label: "Completed Bookings", value: m.completed_bookings },
    { label: "Cancelled Bookings", value: m.cancelled_bookings },
    { label: "Active Salons", value: m.active_salons },
    { label: "Total Customers", value: m.total_customers },
    {
      label: "Completed Booking Value",
      value: formatNPR(m.completed_booking_value_npr),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#17231E]">
            Overview
          </h1>
          <p className="text-sm text-[#64736B]">
            Live database metrics from con-nect ({m.storage_mode === "postgres" ? "Supabase PostgreSQL" : "Local Demo"}).
          </p>
        </div>
        <Link
          href="/admin/bookings"
          className="text-sm font-semibold text-[#173D32] hover:underline"
        >
          Manage all bookings →
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-xs font-medium text-[#64736B]">{s.label}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-[#17231E]">
              {s.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Recent & Upcoming */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7 overflow-x-auto">
          <h2 className="mb-4 text-base font-bold text-[#17231E]">
            Recent Booking Requests
          </h2>
          {m.recent_bookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#64736B]">
              No booking requests yet.
            </p>
          ) : (
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-[#E4E9E6] text-xs text-[#64736B]">
                <tr>
                  <th className="pb-2.5 font-medium">Reference</th>
                  <th className="pb-2.5 font-medium">Customer</th>
                  <th className="pb-2.5 font-medium">Salon</th>
                  <th className="pb-2.5 font-medium">Total</th>
                  <th className="pb-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9E6]">
                {m.recent_bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 font-semibold text-[#173D32]">
                      {b.reference_code}
                    </td>
                    <td className="py-3 text-[#17231E]">{b.customer_name}</td>
                    <td className="py-3 text-[#64736B]">{b.salon_name}</td>
                    <td className="py-3 font-medium">
                      {formatNPR(b.total_price_npr)}
                    </td>
                    <td className="py-3">
                      <Badge
                        className={
                          BOOKING_STATUS_COLORS[b.status] || "bg-slate-100"
                        }
                      >
                        {BOOKING_STATUS_LABELS[b.status] || b.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card className="p-5 lg:col-span-5">
          <h2 className="mb-4 text-base font-bold text-[#17231E]">
            Upcoming Appointments
          </h2>
          {m.upcoming_appointments.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#64736B]">
              No upcoming appointments scheduled.
            </p>
          ) : (
            <div className="space-y-3">
              {m.upcoming_appointments.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-[#E4E9E6] bg-[#FAF9F6] p-3.5 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#17231E]">
                      {b.customer_name}
                    </span>
                    <Badge className={BOOKING_STATUS_COLORS[b.status]}>
                      {BOOKING_STATUS_LABELS[b.status]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#64736B]">
                    {b.salon_name} ·{" "}
                    {b.service_mode === "home_service"
                      ? "Home Service"
                      : "Salon Visit"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#173D32]">
                    {formatReadableDate(b.preferred_date)} at{" "}
                    {formatTime12h(b.preferred_time)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
