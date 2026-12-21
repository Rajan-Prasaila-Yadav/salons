import Link from "next/link";
import { MapPin, Home, Building2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatNPR } from "@/lib/utils";
import type { Salon } from "@/lib/types";

export function SalonCard({ salon }: { salon: Salon }) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-[0_8px_24px_rgba(23,35,30,0.08)]">
      <Link
        href={`/salons/${salon.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF2EF]"
      >
        <img
          src={salon.image_url}
          alt={salon.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/salons/${salon.slug}`}
              className="block text-base font-bold leading-snug text-[#17231E] hover:text-[#173D32]"
            >
              {salon.name}
            </Link>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64736B]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#246B53]" />
              <span className="truncate">{salon.area}, Lalitpur</span>
            </p>
          </div>
          {salon.starting_price_npr !== null &&
            salon.starting_price_npr !== undefined && (
              <div className="text-right shrink-0">
                <p className="text-[11px] font-medium text-[#64736B]">From</p>
                <p className="text-sm font-bold text-[#173D32]">
                  {formatNPR(salon.starting_price_npr)}
                </p>
              </div>
            )}
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {salon.supports_salon_visit && (
            <Badge variant="secondary" className="gap-1 text-[11px] px-2 py-0.5">
              <Building2 className="h-3 w-3 text-[#246B53]" />
              Salon Visit
            </Badge>
          )}
          {salon.supports_home_service && (
            <Badge variant="secondary" className="gap-1 text-[11px] px-2 py-0.5">
              <Home className="h-3 w-3 text-[#246B53]" />
              Home Service
            </Badge>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <Button asChild variant="outline" className="h-10 w-full px-3 text-xs font-semibold">
            <Link href={`/salons/${salon.slug}`}>View Details</Link>
          </Button>
          <Button asChild className="h-10 w-full px-3 text-xs font-semibold">
            <Link href={`/book?salon=${salon.slug}`}>Book Now</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
