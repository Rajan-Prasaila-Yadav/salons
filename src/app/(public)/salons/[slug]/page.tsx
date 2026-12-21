import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Clock,
  Building2,
  Home,
  ChevronLeft,
} from "lucide-react";
import { getPublicSalonBySlug } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { SalonDetailClient } from "@/components/salons/salon-detail-client";

export const dynamic = "force-dynamic";

export default async function SalonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const salon = await getPublicSalonBySlug(slug);
  if (!salon) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:pb-16">
      <Link
        href="/salons"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#64736B] hover:text-[#173D32]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to all salons
      </Link>

      {/* Cover Header */}
      <div className="mb-8 overflow-hidden rounded-[20px] border border-[#E4E9E6] bg-white shadow-[0_2px_12px_rgba(23,35,30,0.04)]">
        <div className="grid md:grid-cols-12">
          <div className="md:col-span-5 bg-[#EEF2EF]">
            <img
              src={salon.image_url}
              alt={salon.name}
              className="h-full min-h-[240px] w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              {salon.supports_salon_visit && (
                <Badge variant="secondary" className="gap-1">
                  <Building2 className="h-3 w-3 text-[#246B53]" />
                  Salon Visit
                </Badge>
              )}
              {salon.supports_home_service && (
                <Badge variant="secondary" className="gap-1">
                  <Home className="h-3 w-3 text-[#246B53]" />
                  Home Service
                </Badge>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#17231E]">
              {salon.name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-[#64736B]">
              <MapPin className="h-4 w-4 shrink-0 text-[#246B53]" />
              <span>{salon.address}</span>
            </p>
            {salon.opening_hours && (
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#64736B]">
                <Clock className="h-4 w-4 shrink-0 text-[#246B53]" />
                <span>
                  {salon.opening_hours}
                </span>
              </p>
            )}

            <p className="mt-4 text-sm leading-relaxed text-[#64736B]">
              {salon.description}
            </p>
          </div>
        </div>
      </div>

      <SalonDetailClient salon={salon} />
    </div>
  );
}
