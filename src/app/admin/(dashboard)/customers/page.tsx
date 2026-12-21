import { listAdminCustomers } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatReadableDate, formatNPR } from "@/lib/utils";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await listAdminCustomers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#17231E]">
          Customers
        </h1>
        <p className="text-sm text-[#64736B]">
          Customer contact details collected from appointment booking requests.
        </p>
      </div>

      <Card className="overflow-x-auto">
        {customers.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#64736B]">
            No customers yet. Customer records appear automatically when bookings are submitted.
          </p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[#E4E9E6] bg-[#FAF9F6] text-xs text-[#64736B]">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Mobile</th>
                <th className="px-4 py-3 font-medium">Address</th>
                <th className="px-4 py-3 font-medium">Bookings</th>
                <th className="px-4 py-3 font-medium">Last Booking</th>
                <th className="px-4 py-3 font-medium">Recent History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9E6]">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#17231E]">
                      {c.full_name}
                    </p>
                    <p className="text-xs text-[#64736B]">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">
                    +977 {c.mobile_number}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#64736B]">
                    {c.area_tole}, Ward {c.ward_number}, {c.municipality}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#173D32]">
                    {c.booking_count}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#64736B]">
                    {c.last_booking_date
                      ? formatReadableDate(c.last_booking_date)
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {c.bookings.slice(0, 2).map((b) => (
                        <Badge key={b.id} variant="outline" className="text-[11px]">
                          {b.reference_code} · {formatNPR(b.total_price_npr)} (
                          {BOOKING_STATUS_LABELS[b.status]})
                        </Badge>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
