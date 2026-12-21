"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  Home,
  Check,
  Search,
  Clock,
  Users,
  Banknote,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  addDaysToDateString,
  cn,
  formatDuration,
  formatNPR,
  formatReadableDate,
  formatTime12h,
  generateTimeSlots,
  getKathmanduNowTime,
  getKathmanduToday,
} from "@/lib/utils";
import {
  bookingCreateSchema,
  type BookingCreateInput,
} from "@/lib/validation";
import type { Salon, Settings } from "@/lib/types";

interface Props {
  salons: Salon[];
  settings: Settings;
  preselectedSalonSlug?: string;
  preselectedServiceIds?: string[];
}

export function BookingFormClient({
  salons,
  settings,
  preselectedSalonSlug,
  preselectedServiceIds = [],
}: Props) {
  const router = useRouter();
  const [salonQuery, setSalonQuery] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState(0);

  const initialSalon = useMemo(() => {
    if (preselectedSalonSlug) {
      const found = salons.find(
        (s) => s.slug === preselectedSalonSlug || s.id === preselectedSalonSlug
      );
      if (found) return found;
    }
    return salons[0] || null;
  }, [salons, preselectedSalonSlug]);

  const today = useMemo(() => getKathmanduToday(), []);
  const maxDate = useMemo(
    () => addDaysToDateString(today, settings.max_advance_days || 14),
    [today, settings.max_advance_days]
  );

  const allSlots = useMemo(
    () =>
      generateTimeSlots(
        settings.working_hours_start || "09:00",
        settings.working_hours_end || "19:00",
        settings.booking_interval_minutes || 30
      ),
    [
      settings.working_hours_start,
      settings.working_hours_end,
      settings.booking_interval_minutes,
    ]
  );

  const initialValidServices = useMemo(() => {
    if (!initialSalon) return [];
    const availableIds = new Set((initialSalon.services || []).map((s) => s.id));
    return preselectedServiceIds.filter((id) => availableIds.has(id));
  }, [initialSalon, preselectedServiceIds]);

  const form = useForm<BookingCreateInput>({
    resolver: zodResolver(bookingCreateSchema),
    defaultValues: {
      salon_id: initialSalon?.id || "",
      service_ids: initialValidServices,
      service_mode: "salon_visit",
      preferred_date: today,
      preferred_time: "",
      customer_count: 1,
      full_name: "",
      mobile_number: "",
      email: "",
      district: "Lalitpur",
      municipality: "Lalitpur Metropolitan City",
      ward_number: "",
      area_tole: "",
      complete_address: "",
      nearby_landmark: "",
      alternative_phone: "",
      special_instructions: "",
      agreed_terms: false,
      agreed_privacy: false,
    },
    mode: "onTouched",
  });

  const watchedSalonId = form.watch("salon_id");
  const watchedServiceIds = form.watch("service_ids");
  const watchedMode = form.watch("service_mode");
  const watchedDate = form.watch("preferred_date");
  const watchedTime = form.watch("preferred_time");
  const watchedCount = Number(form.watch("customer_count") || 1);

  const selectedSalon = useMemo(
    () => salons.find((s) => s.id === watchedSalonId) || null,
    [salons, watchedSalonId]
  );

  const filteredSalons = useMemo(() => {
    if (!salonQuery.trim()) return salons;
    const q = salonQuery.trim().toLowerCase();
    return salons.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.area.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q)
    );
  }, [salons, salonQuery]);

  // Available future time slots for chosen date (Asia/Kathmandu)
  const availableSlots = useMemo(() => {
    if (watchedDate !== today) return allSlots;
    const nowTime = getKathmanduNowTime();
    return allSlots.filter((slot) => slot > nowTime);
  }, [allSlots, watchedDate, today]);

  // Keep selected time valid when date changes
  useEffect(() => {
    if (watchedTime && !availableSlots.includes(watchedTime)) {
      form.setValue("preferred_time", "");
    }
  }, [availableSlots, watchedTime, form]);

  // If salon changes and doesn't support home service, switch to salon_visit
  useEffect(() => {
    if (selectedSalon && !selectedSalon.supports_home_service && watchedMode === "home_service") {
      form.setValue("service_mode", "salon_visit");
    }
  }, [selectedSalon, watchedMode, form]);

  const selectedServices = useMemo(() => {
    if (!selectedSalon) return [];
    return (selectedSalon.services || []).filter((s) =>
      watchedServiceIds.includes(s.id)
    );
  }, [selectedSalon, watchedServiceIds]);

  const unitSum = selectedServices.reduce((acc, s) => acc + s.price_npr, 0);
  const serviceSubtotal = unitSum * watchedCount;
  const travelFee =
    watchedMode === "home_service" ? settings.home_service_travel_fee_npr : 0;
  const finalTotal = serviceSubtotal + travelFee;

  function handleSelectSalon(salon: Salon) {
    form.setValue("salon_id", salon.id, { shouldValidate: true });
    form.setValue("service_ids", [], { shouldValidate: false });
    if (!salon.supports_home_service && watchedMode === "home_service") {
      form.setValue("service_mode", "salon_visit");
    }
  }

  function handleToggleService(id: string) {
    const current = form.getValues("service_ids") || [];
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    form.setValue("service_ids", next, { shouldValidate: true });
  }

  async function onSubmit(values: BookingCreateInput) {
    if (submitting) return;
    setSubmitError(null);
    setSubmitting(true);
    setSubmitStep(0);

    const stepTimer1 = setTimeout(() => setSubmitStep(1), 350);
    const stepTimer2 = setTimeout(() => setSubmitStep(2), 750);

    try {
      const [res] = await Promise.all([
        fetch("/api/public/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        }),
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]);
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(
          data.error || "Unable to submit your booking request. Please try again."
        );
        setSubmitting(false);
        return;
      }

      try {
        sessionStorage.setItem(
          "connect_last_booking",
          JSON.stringify(data.booking)
        );
      } catch {
        // Ignore storage error
      }
      router.push("/book/success");
    } catch {
      setSubmitError(
        "Could not connect to the server. Your booking was NOT saved. Please try again."
      );
      setSubmitting(false);
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
    }
  }

  function onInvalid() {
    setSubmitError("Please complete all required fields highlighted above before submitting.");
  }

  const SUBMIT_STEPS = [
    "Checking your details...",
    "Confirming service pricing...",
    "Submitting your booking request...",
  ];

  const errors = form.formState.errors;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit, onInvalid)}
      className="mx-auto max-w-3xl space-y-6"
      noValidate
    >
      {/* Animated Submitting Overlay */}
      {submitting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17231E]/55 px-4 backdrop-blur-sm"
          role="status"
          aria-live="polite"
        >
          <div className="animate-pop-in w-full max-w-sm rounded-2xl border border-[#E4E9E6] bg-white p-8 text-center shadow-2xl">
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
              <span className="animate-ring-pulse absolute inset-0 rounded-full bg-[#246B53]/25" />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#173D32] text-white">
                <Loader2 className="h-7 w-7 animate-spin" />
              </span>
            </div>
            <h3 className="mt-5 text-lg font-bold text-[#17231E]">
              Submitting your booking
            </h3>
            <p className="mt-1.5 text-sm font-medium text-[#246B53]">
              {SUBMIT_STEPS[submitStep] || SUBMIT_STEPS[0]}
            </p>
            <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E9E6]">
              <div
                className="h-full rounded-full bg-[#173D32] transition-all duration-500 ease-out"
                style={{ width: `${(submitStep + 1) * 33}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-[#64736B]">
              Please keep this tab open for a moment.
            </p>
          </div>
        </div>
      )}
      {/* SECTION 1: SELECT SALON */}
      <Card className="p-5 sm:p-7">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#173D32] text-xs font-bold text-white">
            1
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#17231E]">Select Salon</h2>
            <p className="text-xs text-[#64736B]">
              Choose a salon in Lalitpur for your appointment request.
            </p>
          </div>
        </div>

        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736B]" />
          <Input
            id="booking-salon-filter"
            name="salon_filter"
            value={salonQuery}
            onChange={(e) => setSalonQuery(e.target.value)}
            placeholder="Filter salons by name or area..."
            className="pl-10"
            aria-label="Filter salons"
          />
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {filteredSalons.map((salon) => {
            const active = salon.id === watchedSalonId;
            return (
              <button
                key={salon.id}
                type="button"
                onClick={() => handleSelectSalon(salon)}
                className={cn(
                  "flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all",
                  active
                    ? "border-[#173D32] bg-[#173D32]/[0.04] ring-1 ring-[#173D32]"
                    : "border-[#E4E9E6] bg-white hover:border-[#246B53]/50"
                )}
              >
                <div>
                  <p className="text-sm font-semibold text-[#17231E]">
                    {salon.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64736B]">
                    {salon.address}
                  </p>
                </div>
                <span
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                    active
                      ? "border-[#173D32] bg-[#173D32] text-white"
                      : "border-[#9BA8A1] bg-white"
                  )}
                >
                  {active && <Check className="h-3 w-3" />}
                </span>
              </button>
            );
          })}
        </div>
        {errors.salon_id && (
          <p className="mt-2 text-xs font-medium text-red-600">
            {errors.salon_id.message}
          </p>
        )}
      </Card>

      {/* SECTION 2: SELECT SERVICES */}
      <Card className="p-5 sm:p-7">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#173D32] text-xs font-bold text-white">
              2
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#17231E]">
                Select Services
              </h2>
              <p className="text-xs text-[#64736B]">
                Select one or more services. Selected services apply to each person in your group.
              </p>
            </div>
          </div>
          {watchedServiceIds.length > 0 && (
            <button
              type="button"
              onClick={() => form.setValue("service_ids", [], { shouldValidate: true })}
              className="text-xs font-semibold text-[#173D32] hover:underline shrink-0"
            >
              Clear
            </button>
          )}
        </div>

        {!selectedSalon ? (
          <p className="text-sm text-[#64736B]">
            Please select a salon in Section 1 first.
          </p>
        ) : (
          <div className="space-y-2.5">
            {(selectedSalon.services || []).map((svc) => {
              const checked = watchedServiceIds.includes(svc.id);
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => handleToggleService(svc.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all",
                    checked
                      ? "border-[#173D32] bg-[#173D32]/[0.04] ring-1 ring-[#173D32]"
                      : "border-[#E4E9E6] bg-white hover:border-[#246B53]/50"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                        checked
                          ? "border-[#173D32] bg-[#173D32] text-white"
                          : "border-[#9BA8A1] bg-white"
                      )}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#17231E]">
                          {svc.service_name}
                        </span>
                      </div>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#64736B]">
                        <Clock className="h-3 w-3" />
                        Est. {formatDuration(svc.duration_minutes)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-[#173D32]">
                    {formatNPR(svc.price_npr)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FAF9F6] px-4 py-3 text-sm border border-[#E4E9E6]">
          <span className="text-[#64736B]">
            Selected per-person subtotal ({selectedServices.length} item
            {selectedServices.length === 1 ? "" : "s"})
          </span>
          <span className="font-bold text-[#173D32]">
            {formatNPR(unitSum)}
          </span>
        </div>
        {errors.service_ids && (
          <p className="mt-2 text-xs font-medium text-red-600">
            {errors.service_ids.message}
          </p>
        )}
      </Card>

      {/* SECTION 3: SERVICE LOCATION */}
      <Card className="p-5 sm:p-7">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#173D32] text-xs font-bold text-white">
            3
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#17231E]">
              Service Location
            </h2>
            <p className="text-xs text-[#64736B]">
              Choose whether you want to visit the salon or request home service.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => form.setValue("service_mode", "salon_visit", { shouldValidate: true })}
            className={cn(
              "flex flex-col items-start rounded-2xl border p-4 text-left transition-all",
              watchedMode === "salon_visit"
                ? "border-[#173D32] bg-[#173D32]/[0.04] ring-1 ring-[#173D32]"
                : "border-[#E4E9E6] bg-white hover:border-[#246B53]/50"
            )}
          >
            <div className="flex w-full items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#173D32]/10 text-[#173D32]">
                <Building2 className="h-4 w-4" />
              </span>
              <Badge variant="verified">Additional fee: NPR 0</Badge>
            </div>
            <p className="mt-3 text-base font-bold text-[#17231E]">
              Visit Salon
            </p>
            <p className="mt-1 text-xs text-[#64736B]">
              Visit {selectedSalon?.name || "the salon"} at your requested time.
            </p>
          </button>

          <button
            type="button"
            disabled={selectedSalon ? !selectedSalon.supports_home_service : false}
            onClick={() => form.setValue("service_mode", "home_service", { shouldValidate: true })}
            className={cn(
              "flex flex-col items-start rounded-2xl border p-4 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50",
              watchedMode === "home_service"
                ? "border-[#173D32] bg-[#173D32]/[0.04] ring-1 ring-[#173D32]"
                : "border-[#E4E9E6] bg-white hover:border-[#246B53]/50"
            )}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8AD69]/20 text-[#7A5920]">
                <Home className="h-4 w-4" />
              </span>
              <Badge variant="accent">
                +{formatNPR(settings.home_service_travel_fee_npr)} travel fee
              </Badge>
            </div>
            <p className="mt-3 text-base font-bold text-[#17231E]">
              Home Service
            </p>
            <p className="mt-1 text-xs text-[#64736B]">
              {selectedSalon && !selectedSalon.supports_home_service
                ? "Not available for this salon."
                : "Flat travel fee charged once per booking."}
            </p>
          </button>
        </div>
      </Card>

      {/* SECTION 4: APPOINTMENT DETAILS */}
      <Card className="p-5 sm:p-7">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#173D32] text-xs font-bold text-white">
            4
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#17231E]">
              Appointment Details
            </h2>
            <p className="text-xs text-[#64736B]">
              Asia/Kathmandu timezone · Requests are subject to admin confirmation.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="preferred_date">Preferred Date *</Label>
            <Input
              id="preferred_date"
              type="date"
              min={today}
              max={maxDate}
              {...form.register("preferred_date")}
            />
            {errors.preferred_date && (
              <p className="text-xs text-red-600">
                {errors.preferred_date.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="preferred_time">Preferred Time *</Label>
            <select
              id="preferred_time"
              {...form.register("preferred_time")}
              className="h-11 w-full rounded-xl border border-[#E4E9E6] bg-white px-3 text-sm text-[#17231E] focus:outline-none focus:ring-2 focus:ring-[#246B53]"
            >
              <option value="">Select time slot</option>
              {availableSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {formatTime12h(slot)}
                </option>
              ))}
            </select>
            {availableSlots.length === 0 && (
              <p className="text-xs text-amber-700">
                No remaining slots today. Please pick tomorrow or a later date.
              </p>
            )}
            {errors.preferred_time && (
              <p className="text-xs text-red-600">
                {errors.preferred_time.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="customer_count" className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#246B53]" />
              People (1–5) *
            </Label>
            <select
              id="customer_count"
              {...form.register("customer_count", { valueAsNumber: true })}
              className="h-11 w-full rounded-xl border border-[#E4E9E6] bg-white px-3 text-sm text-[#17231E] focus:outline-none focus:ring-2 focus:ring-[#246B53]"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Person" : "People"}
                </option>
              ))}
            </select>
            {errors.customer_count && (
              <p className="text-xs text-red-600">
                {errors.customer_count.message}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#E4E9E6] bg-[#FAF9F6] p-3 text-xs text-[#64736B]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#246B53]" />
          <p>
            Selected services apply to every person in the group. Home service travel fee is charged once per booking. Preferred times are requests and require administrator confirmation.
          </p>
        </div>
      </Card>

      {/* SECTION 5: CUSTOMER INFORMATION */}
      <Card className="p-5 sm:p-7">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#173D32] text-xs font-bold text-white">
            5
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#17231E]">
              Your Information
            </h2>
            <p className="text-xs text-[#64736B]">
              Nepali and English names and addresses are supported.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="full_name">Full Name *</Label>
            <Input
              id="full_name"
              autoComplete="name"
              placeholder="e.g. Aarav Shrestha"
              {...form.register("full_name")}
            />
            {errors.full_name && (
              <p className="text-xs text-red-600">{errors.full_name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mobile_number">Mobile Number *</Label>
            <div className="flex">
              <span className="inline-flex h-11 items-center rounded-l-xl border border-r-0 border-[#E4E9E6] bg-[#FAF9F6] px-3 text-sm font-semibold text-[#173D32]">
                +977
              </span>
              <Input
                id="mobile_number"
                autoComplete="tel-national"
                inputMode="numeric"
                maxLength={10}
                placeholder="98XXXXXXXX"
                className="rounded-l-none"
                {...form.register("mobile_number")}
              />
            </div>
            {errors.mobile_number && (
              <p className="text-xs text-red-600">
                {errors.mobile_number.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              {...form.register("email")}
            />
            {errors.email && (
              <p className="text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="district">District *</Label>
            <Input id="district" {...form.register("district")} />
            {errors.district && (
              <p className="text-xs text-red-600">{errors.district.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="municipality">Municipality *</Label>
            <Input id="municipality" {...form.register("municipality")} />
            {errors.municipality && (
              <p className="text-xs text-red-600">
                {errors.municipality.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ward_number">Ward Number *</Label>
            <Input
              id="ward_number"
              placeholder="e.g. 3"
              {...form.register("ward_number")}
            />
            {errors.ward_number && (
              <p className="text-xs text-red-600">
                {errors.ward_number.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="area_tole">Area or Tole *</Label>
            <Input
              id="area_tole"
              placeholder="e.g. Jhamsikhel"
              {...form.register("area_tole")}
            />
            {errors.area_tole && (
              <p className="text-xs text-red-600">{errors.area_tole.message}</p>
            )}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="complete_address">Complete Address *</Label>
            <Input
              id="complete_address"
              autoComplete="street-address"
              placeholder="Street, house number, or directions"
              {...form.register("complete_address")}
            />
            {errors.complete_address && (
              <p className="text-xs text-red-600">
                {errors.complete_address.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="nearby_landmark">
              Nearby Landmark{" "}
              {watchedMode === "home_service" ? "*" : "(optional)"}
            </Label>
            <Input
              id="nearby_landmark"
              placeholder="e.g. Near Bhatbhateni / Chowk"
              {...form.register("nearby_landmark")}
            />
            {errors.nearby_landmark && (
              <p className="text-xs text-red-600">
                {errors.nearby_landmark.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="alternative_phone">
              Alternative Phone (optional)
            </Label>
            <Input
              id="alternative_phone"
              inputMode="numeric"
              maxLength={10}
              placeholder="98XXXXXXXX"
              {...form.register("alternative_phone")}
            />
            {errors.alternative_phone && (
              <p className="text-xs text-red-600">
                {errors.alternative_phone.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="special_instructions">
              Special Instructions (optional)
            </Label>
            <Textarea
              id="special_instructions"
              rows={3}
              placeholder="Any styling preferences or access notes..."
              {...form.register("special_instructions")}
            />
          </div>
        </div>
      </Card>

      {/* SECTION 6: BOOKING SUMMARY */}
      <Card className="border-[#173D32]/25 p-5 sm:p-7">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#173D32] text-xs font-bold text-white">
            6
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#17231E]">
              Booking Summary
            </h2>
            <p className="text-xs text-[#64736B]">
              Final pricing is independently validated and recalculated on the server.
            </p>
          </div>
        </div>

        <div className="space-y-3 divide-y divide-[#E4E9E6] text-sm">
          <div className="space-y-2.5 pb-1">
            <div className="flex justify-between gap-4">
              <span className="text-[#64736B]">Salon</span>
              <span className="font-semibold text-[#17231E] text-right">
                {selectedSalon?.name || "—"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#64736B]">Service Mode</span>
              <span className="font-semibold text-[#17231E]">
                {watchedMode === "home_service" ? "Home Service" : "Visit Salon"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#64736B]">Preferred Date & Time</span>
              <span className="font-semibold text-[#17231E] text-right">
                {watchedDate ? formatReadableDate(watchedDate) : "—"} ·{" "}
                {watchedTime ? formatTime12h(watchedTime) : "Not selected"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#64736B]">Number of People</span>
              <span className="font-semibold text-[#17231E]">
                {watchedCount}
              </span>
            </div>
          </div>

          <div className="pt-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#64736B]">
              Selected Services
            </p>
            {selectedServices.length === 0 ? (
              <p className="text-xs text-[#64736B]">No services selected yet.</p>
            ) : (
              <div className="space-y-1.5">
                {selectedServices.map((s) => (
                  <div key={s.id} className="flex justify-between text-sm">
                    <span className="text-[#17231E]">
                      {s.service_name}
                      {watchedCount > 1 ? ` × ${watchedCount}` : ""}
                    </span>
                    <span className="font-medium text-[#17231E]">
                      {formatNPR(s.price_npr * watchedCount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5 pt-3">
            <div className="flex justify-between text-sm">
              <span className="text-[#64736B]">Service Subtotal</span>
              <span className="font-medium text-[#17231E]">
                {formatNPR(serviceSubtotal)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#64736B]">
                Travel Fee ({watchedMode === "home_service" ? "Home Service" : "Visit Salon"})
              </span>
              <span className="font-medium text-[#17231E]">
                {formatNPR(travelFee)}
              </span>
            </div>
            <div className="flex justify-between pt-2 text-lg font-bold">
              <span className="text-[#17231E]">Final Total</span>
              <span className="text-[#173D32]">{formatNPR(finalTotal)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-3 text-xs font-medium text-[#173D32]">
            <Banknote className="h-4 w-4 text-[#246B53]" />
            Payment Method: <span className="font-bold">Cash After Service</span>
          </div>
        </div>

        {/* Consent Checkboxes */}
        <div className="mt-5 space-y-3">
          <label className="flex items-start gap-2.5 text-sm text-[#17231E] cursor-pointer">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border-[#CBD5D0] accent-[#173D32]"
              {...form.register("agreed_terms")}
            />
            <span>
              I agree to the{" "}
              <a href="/terms" target="_blank" className="font-semibold text-[#173D32] underline">
                booking terms
              </a>{" "}
              and understand this is a request pending confirmation.
            </span>
          </label>
          {errors.agreed_terms && (
            <p className="text-xs text-red-600">{errors.agreed_terms.message}</p>
          )}

          <label className="flex items-start gap-2.5 text-sm text-[#17231E] cursor-pointer">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border-[#CBD5D0] accent-[#173D32]"
              {...form.register("agreed_privacy")}
            />
            <span>
              I consent to the use of my submitted contact information solely for processing this booking request under the{" "}
              <a href="/privacy" target="_blank" className="font-semibold text-[#173D32] underline">
                privacy policy
              </a>
              .
            </span>
          </label>
          {errors.agreed_privacy && (
            <p className="text-xs text-red-600">{errors.agreed_privacy.message}</p>
          )}
        </div>

        {submitError && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{submitError}</p>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="mt-6 w-full h-12 text-base gap-2"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting Request...
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              Submit Booking Request
            </>
          )}
        </Button>
      </Card>
    </form>
  );
}
