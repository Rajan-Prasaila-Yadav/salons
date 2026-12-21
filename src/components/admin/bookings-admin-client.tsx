"use client";

import { useMemo, useState } from "react";
import { Download, Search, X, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  BOOKING_STATUS_COLORS,
  BOOKING_STATUS_LABELS,
  BOOKING_STATUSES,
} from "@/lib/constants";
import { formatNPR, formatReadableDate, formatTime12h } from "@/lib/utils";
import type { Booking, BookingStatus, PaymentStatus } from "@/lib/types";

export function BookingsAdminClient({
  initialBookings,
}: {
  initialBookings: Booking[];
}) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          b.reference_code.toLowerCase().includes(q) ||
          (b.customer_name || "").toLowerCase().includes(q) ||
          (b.customer_mobile || "").includes(q) ||
          (b.salon_name || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, search, statusFilter]);

  function openDetail(b: Booking) {
    setSelected(b);
    setNotes(b.admin_notes || "");
    setRescheduleDate(b.preferred_date);
    setRescheduleTime(b.preferred_time);
    setFeedback(null);
  }

  async function patchBooking(
    id: string,
    payload: {
      status?: BookingStatus;
      payment_status?: PaymentStatus;
      preferred_date?: string;
      preferred_time?: string;
      admin_notes?: string;
    }
  ) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Update failed.");
        return;
      }
      const updated = data.booking as Booking;
      setBookings((prev) =>
        prev.map((x) => (x.id === updated.id ? updated : x))
      );
      if (selected?.id === updated.id) setSelected(updated);
      setFeedback("Saved changes.");
    } catch {
      setFeedback("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#17231E]">
            Bookings
          </h1>
          <p className="text-sm text-[#64736B]">
            Review, confirm, reschedule, complete, and record cash payments.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="gap-2 w-fit">
          <a href="/api/admin/bookings/export">
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        </Button>
      </div>

      {/* Filters */}
      <Card className="flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736B]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, customer, mobile, or salon..."
            className="pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl border border-[#E4E9E6] bg-white px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#246B53]"
        >
          <option value="all">All Statuses</option>
          {BOOKING_STATUSES.map((st) => (
            <option key={st} value={st}>
              {BOOKING_STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </Card>

      {/* Table */}
      <Card className="overflow-x-auto">
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#64736B]">
            No bookings found matching your filter.
          </p>
        ) : (
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-[#E4E9E6] bg-[#FAF9F6] text-xs text-[#64736B]">
              <tr>
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Salon</th>
                <th className="px-4 py-3 font-medium">Mode</th>
                <th className="px-4 py-3 font-medium">Date & Time</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9E6]">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-[#FAF9F6]/60">
                  <td className="px-4 py-3 font-semibold text-[#173D32]">
                    {b.reference_code}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#17231E]">
                      {b.customer_name}
                    </p>
                    <p className="text-xs text-[#64736B]">
                      +977 {b.customer_mobile}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[#64736B]">{b.salon_name}</td>
                  <td className="px-4 py-3 text-xs">
                    {b.service_mode === "home_service"
                      ? "Home Service"
                      : "Visit Salon"}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-medium text-[#17231E]">
                      {formatReadableDate(b.preferred_date)}
                    </p>
                    <p className="text-[#64736B]">
                      {formatTime12h(b.preferred_time)}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {formatNPR(b.total_price_npr)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        b.payment_status === "paid" ? "verified" : "secondary"
                      }
                      className="capitalize"
                    >
                      {b.payment_status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={BOOKING_STATUS_COLORS[b.status]}>
                      {BOOKING_STATUS_LABELS[b.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openDetail(b)}
                    >
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E9E6] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#E4E9E6] pb-4">
              <div>
                <p className="text-xs text-[#64736B]">Booking Details</p>
                <h2 className="text-xl font-bold text-[#173D32]">
                  {selected.reference_code}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl p-1.5 hover:bg-[#FAF9F6]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-[#FAF9F6] p-3.5">
                <p className="text-xs font-semibold text-[#64736B]">Customer</p>
                <p className="mt-1 font-bold text-[#17231E]">
                  {selected.customer_name}
                </p>
                <p className="text-xs text-[#64736B]">
                  +977 {selected.customer_mobile}
                </p>
                <p className="text-xs text-[#64736B]">
                  {selected.customer_email}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] p-3.5">
                <p className="text-xs font-semibold text-[#64736B]">Address</p>
                <p className="mt-1 text-xs text-[#17231E]">
                  {selected.complete_address}, {selected.area_tole}, Ward{" "}
                  {selected.ward_number}, {selected.municipality},{" "}
                  {selected.district}
                </p>
                {selected.nearby_landmark && (
                  <p className="mt-1 text-xs text-[#64736B]">
                    Landmark: {selected.nearby_landmark}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#E4E9E6] p-4 text-sm">
              <p className="font-semibold text-[#17231E]">
                Services ({selected.customer_count} customer
                {selected.customer_count > 1 ? "s" : ""})
              </p>
              <ul className="mt-2 space-y-1 text-xs text-[#64736B]">
                {(selected.items || []).map((i) => (
                  <li key={i.id} className="flex justify-between">
                    <span>
                      {i.service_name} × {i.quantity}
                    </span>
                    <span className="font-medium text-[#17231E]">
                      {formatNPR(i.unit_price_npr * i.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-[#E4E9E6] pt-2 text-sm font-bold">
                <span>Total (incl. travel fee {formatNPR(selected.travel_fee_npr)})</span>
                <span className="text-[#173D32]">
                  {formatNPR(selected.total_price_npr)}
                </span>
              </div>
            </div>

            {/* Status & Cash Payment Actions */}
            <div className="mt-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#64736B]">
                Update Status
              </p>
              <div className="flex flex-wrap gap-2">
                {BOOKING_STATUSES.map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    disabled={saving}
                    variant={selected.status === st ? "default" : "outline"}
                    onClick={() => patchBooking(selected.id, { status: st })}
                  >
                    {BOOKING_STATUS_LABELS[st]}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Button
                  size="sm"
                  variant={
                    selected.payment_status === "paid" ? "secondary" : "outline"
                  }
                  disabled={saving}
                  onClick={() =>
                    patchBooking(selected.id, {
                      payment_status:
                        selected.payment_status === "paid" ? "unpaid" : "paid",
                    })
                  }
                >
                  {selected.payment_status === "paid"
                    ? "Cash Payment Recorded (Paid)"
                    : "Mark Cash Payment Paid"}
                </Button>
              </div>
            </div>

            {/* Reschedule & Notes */}
            <div className="mt-5 grid gap-3 border-t border-[#E4E9E6] pt-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Reschedule Date</Label>
                <Input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Reschedule Time</Label>
                <Input
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                />
              </div>
            </div>
            <div className="mt-3 space-y-1">
              <Label>Private Admin Notes</Label>
              <Textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Internal notes (never shown to customers)"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#246B53]">
                {feedback}
              </span>
              <Button
                disabled={saving}
                onClick={() =>
                  patchBooking(selected.id, {
                    preferred_date: rescheduleDate,
                    preferred_time: rescheduleTime,
                    admin_notes: notes,
                  })
                }
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Schedule & Notes
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
