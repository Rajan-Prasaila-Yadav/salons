"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSearchBar({ areas }: { areas: string[] }) {
  const router = useRouter();
  const [area, setArea] = useState("Lalitpur");

  function handleExplore() {
    if (area === "Lalitpur") {
      router.push("/salons");
    } else {
      router.push(`/salons?area=${encodeURIComponent(area)}`);
    }
  }

  return (
    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative w-full sm:w-[205px] shrink-0">
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#246B53]" />
        <select
          id="hero-location"
          name="location"
          aria-label="Select location in Lalitpur"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="h-12 w-full appearance-none rounded-xl border border-[#CBD5D0] bg-white pl-10 pr-8 text-sm font-medium text-[#17231E] focus:outline-none focus:ring-2 focus:ring-[#246B53]"
        >
          <option value="Lalitpur">Lalitpur (All Areas)</option>
          {areas.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      <Button size="lg" onClick={handleExplore} className="w-full sm:w-auto shrink-0 gap-2">
        Explore Salons
        <ArrowRight className="h-4 w-4" />
      </Button>

      <Button asChild size="lg" variant="outline" className="w-full sm:w-auto shrink-0">
        <Link href="/book">Book Now</Link>
      </Button>
    </div>
  );
}
