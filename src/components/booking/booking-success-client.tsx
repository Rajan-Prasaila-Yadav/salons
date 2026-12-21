"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Calendar,
  Clock,
  Banknote,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatNPR, formatReadableDate, formatTime12h } from "@/lib/utils";

interface ConfirmationSummary {
  reference_code: string;
  salon_name: string;
  preferred_date: string;
  preferred_time: string;
  service_mode: string;
  customer_count: number;
  service_subtotal_npr: number;
  travel_fee_npr: number;
  total_price_npr: number;
  status: string;
  payment_method: string;
  is_demo: boolean;
  items?: Array<{ service_name: string; unit_price_npr: number; quantity: number }>;
}

const CONFETTI_PIECES = [
  { left: "6%", delay: "0ms", color: "#173D32", size: "w-2.5 h-2.5" },
  { left: "14%", delay: "120ms", color: "#D8AD69", size: "w-2 h-3.5" },
  { left: "22%", delay: "60ms", color: "#F77F00", size: "w-2.5 h-2.5" },
  { left: "30%", delay: "220ms", color: "#246B53", size: "w-2 h-3" },
  { left: "38%", delay: "140ms", color: "#14213D", size: "w-2.5 h-2.5" },
  { left: "46%", delay: "40ms", color: "#D8AD69", size: "w-2 h-3.5" },
  { left: "54%", delay: "180ms", color: "#F77F00", size: "w-2.5 h-2.5" },
  { left: "62%", delay: "90ms", color: "#246B53", size: "w-2 h-3" },
  { left: "70%", delay: "240ms", color: "#173D32", size: "w-2.5 h-2.5" },
  { left: "78%", delay: "110ms", color: "#D8AD69", size: "w-2 h-3.5" },
  { left: "86%", delay: "160ms", color: "#F77F00", size: "w-2.5 h-2.5" },
  { left: "93%", delay: "70ms", color: "#14213D", size: "w-2 h-3" },
  { left: "18%", delay: "320ms", color: "#246B53", size: "w-2 h-2" },
  { left: "42%", delay: "360ms", color: "#F77F00", size: "w-2 h-2" },
  { left: "66%", delay: "300ms", color: "#D8AD69", size: "w-2 h-2" },
  { left: "82%", delay: "380ms", color: "#173D32", size: "w-2 h-2" },
];

export function BookingSuccessClient() {
  const [summary, setSummary] = useState<ConfirmationSummary | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("connect_last_booking");
      if (raw) {
        setSummary(JSON.parse(raw) as ConfirmationSummary);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setLoaded(true);
    }
  }, []);

  async function copyRef() {
    if (!summary?.reference_code) return;
    try {
      await navigator.clipboard.writeText(summary.reference_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  }

  if (!loaded) {
    return (
      <Card className="mx-auto max-w-xl p-10 text-center text-sm text-[#64736B]">
        Loading confirmation...
      </Card>
    );
  }

  return (
    <Card className="relative mx-auto max-w-xl overflow-hidden p-6 sm:p-10 text-center">
      {/* Celebration Confetti Burst */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden"
        aria-hidden="true"
      >
        {CONFETTI_PIECES.map((p, idx) => (
          <span
            key={idx}
            className={`animate-confetti absolute top-0 rounded-sm ${p.size}`}
            style={{
              left: p.left,
              backgroundColor: p.color,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Animated Checkmark Badge */}
      <div className="relative z-10">
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
          <span className="animate-ring-pulse absolute inset-0 rounded-full bg-emerald-400/30" />
          <div className="animate-pop-in relative flex h-16 w-16 items-center justify-center rounded-full bg-[#173D32] text-white shadow-lg">
            <CheckCircle2 className="h-9 w-9 text-[#D8AD69]" />
          </div>
        </div>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#D8AD69]/40 bg-[#D8AD69]/15 px-3 py-1 text-xs font-semibold text-[#7A5920]">
          <Sparkles className="h-3.5 w-3.5" />
          Booking Confirmed as Received
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#17231E] sm:text-3xl">
          Congratulations! You&apos;re Booked.
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#64736B]">
          Your booking request has been received. Our team will review your request and contact you shortly for confirmation.
        </p>

        {summary ? (
          <div className="mt-6 rounded-2xl border border-[#E4E9E6] bg-[#FAF9F6] p-5 text-left text-sm">
            <div className="flex items-center justify-between gap-3 border-b border-[#E4E9E6] pb-3">
              <div>
                <p className="text-xs text-[#64736B]">Booking Reference</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <p className="text-lg font-bold tracking-wide text-[#173D32]">
                    {summary.reference_code}
                  </p>
                  <button
                    type="button"
                    onClick={copyRef}
                    className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#E4E9E6] bg-white px-2 text-[11px] font-medium text-[#17231E] hover:bg-[#EFF3F1]"
                    aria-label="Copy booking reference"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-[#246B53]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
              <Badge variant="verified" className="uppercase">
                {summary.status}
              </Badge>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="flex justify-between gap-3">
                <span className="text-[#64736B]">Salon</span>
                <span className="font-semibold text-[#17231E] text-right">
                  {summary.salon_name}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[#64736B]">
                  <Calendar className="h-3.5 w-3.5" />
                  Requested Date
                </span>
                <span className="font-medium text-[#17231E]">
                  {formatReadableDate(summary.preferred_date)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[#64736B]">
                  <Clock className="h-3.5 w-3.5" />
                  Requested Time
                </span>
                <span className="font-medium text-[#17231E]">
                  {formatTime12h(summary.preferred_time)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#64736B]">Service Mode</span>
                <span className="font-medium text-[#17231E]">
                  {summary.service_mode === "home_service"
                    ? "Home Service"
                    : "Visit Salon"}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E4E9E6] pt-2.5 text-base font-bold">
                <span className="text-[#17231E]">Total Price</span>
                <span className="text-[#173D32]">
                  {formatNPR(summary.total_price_npr)}
                </span>
              </div>
              <p className="flex items-center gap-1.5 text-xs text-[#64736B]">
                <Banknote className="h-3.5 w-3.5 text-[#246B53]" />
                Payment Method: Cash After Service
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-[#E4E9E6] bg-[#FAF9F6] p-4 text-xs text-[#64736B]">
            No recent booking summary was found in this browser session. For privacy, customer booking details are never exposed via public URLs.
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild size="lg">
            <Link href="/">Return to Homepage</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/book">Book Another Service</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
