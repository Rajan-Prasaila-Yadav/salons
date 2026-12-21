import { getSettings, listPublicSalons } from "@/lib/db";
import { BookingFormClient } from "@/components/booking/booking-form-client";

export const dynamic = "force-dynamic";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ salon?: string; services?: string }>;
}) {
  const sp = await searchParams;
  const [salons, settings] = await Promise.all([
    listPublicSalons(),
    getSettings(),
  ]);

  const preselectedServices = sp.services
    ? sp.services.split(",").filter(Boolean)
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto mb-8 max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-[#17231E] sm:text-4xl">
          Request an Appointment
        </h1>
        <p className="mt-2 text-sm text-[#64736B] sm:text-base">
          Complete the simple form below. No account required — pay cash after service.
        </p>
      </div>

      <BookingFormClient
        salons={salons}
        settings={settings}
        preselectedSalonSlug={sp.salon}
        preselectedServiceIds={preselectedServices}
      />
    </div>
  );
}
