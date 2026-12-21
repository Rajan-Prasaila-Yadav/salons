"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock,
  ArrowRight,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatDuration, formatNPR } from "@/lib/utils";
import type { Salon } from "@/lib/types";

export function SalonDetailClient({ salon }: { salon: Salon }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const services = salon.services || [];

  function toggleService(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const selectedServices = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const subtotal = selectedServices.reduce((acc, s) => acc + s.price_npr, 0);
  const totalDuration = selectedServices.reduce(
    (acc, s) => acc + s.duration_minutes,
    0
  );

  function goToBooking() {
    const params = new URLSearchParams();
    params.set("salon", salon.slug);
    if (selectedIds.length > 0) {
      params.set("services", selectedIds.join(","));
    }
    router.push(`/book?${params.toString()}`);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Service Catalogue */}
      <div className="lg:col-span-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#17231E]">
              Service Catalogue
            </h2>
            <p className="mt-1 text-sm text-[#64736B]">
              Select one or multiple services to carry straight into the booking form.
            </p>
          </div>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs font-semibold text-[#173D32] hover:underline"
            >
              Clear selection
            </button>
          )}
        </div>

        <div className="space-y-3">
          {services.map((service) => {
            const active = selectedIds.includes(service.id);
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => toggleService(service.id)}
                className={cn(
                  "flex w-full items-start justify-between gap-4 rounded-2xl border p-4 text-left transition-all sm:p-5",
                  active
                    ? "border-[#173D32] bg-[#173D32]/[0.03] shadow-[0_0_0_1px_#173D32]"
                    : "border-[#E4E9E6] bg-white hover:border-[#246B53]/50"
                )}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                      active
                        ? "border-[#173D32] bg-[#173D32] text-white"
                        : "border-[#9BA8A1] bg-white"
                    )}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold leading-snug text-[#17231E]">
                        {service.service_name}
                      </span>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64736B]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Est. {formatDuration(service.duration_minutes)}
                      </span>
                      {service.is_price_verified && (
                        <Badge variant="verified" className="text-[10px] px-2 py-0">
                          Listed Price
                        </Badge>
                      )}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-base font-bold text-[#173D32]">
                    {formatNPR(service.price_npr)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E4E9E6] bg-[#FAF9F6] p-4 text-xs text-[#64736B]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#246B53]" />
          <p>
            Service prices are listed in NPR. Estimated durations are approximate and may vary slightly at the salon.
          </p>
        </div>
      </div>

      {/* Desktop Selected Summary */}
      <div className="hidden lg:col-span-4 lg:block">
        <Card className="sticky top-24 p-6">
          <h3 className="text-base font-bold text-[#17231E]">
            Selected Services
          </h3>

          {selectedServices.length === 0 ? (
            <p className="mt-3 text-sm text-[#64736B]">
              No services selected yet. Choose services on the left or continue to the booking form to select them there.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {selectedServices.map((s) => (
                <div
                  key={s.id}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <span className="text-[#17231E]">{s.service_name}</span>
                  <span className="shrink-0 font-semibold text-[#173D32]">
                    {formatNPR(s.price_npr)}
                  </span>
                </div>
              ))}
              <div className="border-t border-[#E4E9E6] pt-3">
                <div className="flex items-center justify-between text-xs text-[#64736B]">
                  <span>Est. total duration</span>
                  <span>{formatDuration(totalDuration)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-base font-bold text-[#17231E]">
                  <span>Per-person subtotal</span>
                  <span className="text-[#173D32]">{formatNPR(subtotal)}</span>
                </div>
              </div>
            </div>
          )}

          <Button onClick={goToBooking} size="lg" className="mt-6 w-full gap-2">
            Book Now
            <ArrowRight className="h-4 w-4" />
          </Button>
          <p className="mt-2.5 text-center text-xs text-[#64736B]">
            No account needed · Pay cash after service
          </p>
        </Card>
      </div>

      {/* Sticky Mobile Booking Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E4E9E6] bg-white/95 p-3 shadow-[0_-6px_20px_rgba(23,35,30,0.08)] backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#64736B]">
              {selectedServices.length === 0
                ? "Ready to book?"
                : `${selectedServices.length} service${selectedServices.length > 1 ? "s" : ""} selected`}
            </p>
            <p className="text-base font-bold text-[#173D32]">
              {selectedServices.length === 0
                ? salon.starting_price_npr
                  ? `From ${formatNPR(salon.starting_price_npr)}`
                  : "Request booking"
                : formatNPR(subtotal)}
            </p>
          </div>
          <Button onClick={goToBooking} className="shrink-0 gap-1.5">
            Book Now
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
