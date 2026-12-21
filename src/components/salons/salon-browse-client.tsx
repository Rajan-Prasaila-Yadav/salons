"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SalonCard } from "./salon-card";
import type { Salon } from "@/lib/types";

interface Props {
  initialSalons: Salon[];
  areas: string[];
  initialSearch?: string;
  initialArea?: string;
  initialMode?: string;
}

export function SalonBrowseClient({
  initialSalons,
  areas,
  initialSearch = "",
  initialArea = "all",
  initialMode = "all",
}: Props) {
  const [search, setSearch] = useState(initialSearch);
  const [area, setArea] = useState(initialArea || "all");
  const [mode, setMode] = useState(initialMode || "all");
  const [sort, setSort] = useState("featured");

  const filtered = useMemo(() => {
    let list = [...initialSalons];

    if (area && area !== "all") {
      list = list.filter((s) => s.area.toLowerCase() === area.toLowerCase());
    }
    if (mode === "home_service") {
      list = list.filter((s) => s.supports_home_service);
    } else if (mode === "salon_visit") {
      list = list.filter((s) => s.supports_salon_visit);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((s) => {
        const matchSalon =
          s.name.toLowerCase().includes(q) ||
          s.area.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q);
        const matchService = (s.services || []).some((sv) =>
          (sv.service_name || "").toLowerCase().includes(q)
        );
        return matchSalon || matchService;
      });
    }

    if (sort === "price_asc") {
      list.sort(
        (a, b) =>
          (a.starting_price_npr ?? Infinity) - (b.starting_price_npr ?? Infinity)
      );
    } else if (sort === "price_desc") {
      list.sort(
        (a, b) => (b.starting_price_npr ?? -1) - (a.starting_price_npr ?? -1)
      );
    }

    return list;
  }, [initialSalons, search, area, mode, sort]);

  const hasFilters =
    search.trim() !== "" || area !== "all" || mode !== "all" || sort !== "featured";

  function clearFilters() {
    setSearch("");
    setArea("all");
    setMode("all");
    setSort("featured");
  }

  return (
    <div>
      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#E4E9E6] bg-white p-4 shadow-[0_2px_10px_rgba(23,35,30,0.03)] sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736B]" />
            <Input
              id="salons-search"
              name="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search salon name or service..."
              className="pl-10"
              aria-label="Search salon name or service"
            />
          </div>

          <div className="md:col-span-3">
            <select
              id="salons-area"
              name="area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              aria-label="Filter by location"
              className="h-11 w-full rounded-xl border border-[#E4E9E6] bg-white px-3.5 text-sm text-[#17231E] focus:outline-none focus:ring-2 focus:ring-[#246B53]"
            >
              <option value="all">All Lalitpur Areas</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              id="salons-mode"
              name="mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              aria-label="Filter by service mode"
              className="h-11 w-full rounded-xl border border-[#E4E9E6] bg-white px-3.5 text-sm text-[#17231E] focus:outline-none focus:ring-2 focus:ring-[#246B53]"
            >
              <option value="all">All Service Modes</option>
              <option value="salon_visit">Salon Visit</option>
              <option value="home_service">Home Service</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              id="salons-sort"
              name="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort by price"
              className="h-11 w-full rounded-xl border border-[#E4E9E6] bg-white px-3.5 text-sm text-[#17231E] focus:outline-none focus:ring-2 focus:ring-[#246B53]"
            >
              <option value="featured">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[#64736B]">
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Showing {filtered.length} of {initialSalons.length} listings
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#173D32] hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#CBD5D0] bg-white px-6 py-16 text-center">
          <p className="text-lg font-semibold text-[#17231E]">
            No salons matched your filters
          </p>
          <p className="mt-2 text-sm text-[#64736B]">
            Try clearing your search term or selecting a different area in Lalitpur.
          </p>
          <Button onClick={clearFilters} variant="outline" className="mt-5">
            Clear all filters
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((salon) => (
            <SalonCard key={salon.id} salon={salon} />
          ))}
        </div>
      )}
    </div>
  );
}
