import { getSettings, listPublicSalons } from "@/lib/db";
import { SalonBrowseClient } from "@/components/salons/salon-browse-client";

export const dynamic = "force-dynamic";

export default async function SalonsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; area?: string; mode?: string }>;
}) {
  const sp = await searchParams;
  const [salons, settings] = await Promise.all([
    listPublicSalons(),
    getSettings(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#17231E]">
          Explore Salons in Lalitpur
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#64736B] sm:text-base">
          Compare services and starting prices, check available modes, and request your appointment in minutes.
        </p>
      </div>

      <SalonBrowseClient
        initialSalons={salons}
        areas={settings.allowed_areas}
        initialSearch={sp.search || ""}
        initialArea={sp.area || "all"}
        initialMode={sp.mode || "all"}
      />
    </div>
  );
}
