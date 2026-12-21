import Link from "next/link";
import {
  CalendarCheck,
  Home,
  Search,
  CheckCircle2,
  ArrowRight,
  Clock,
  Banknote,
} from "lucide-react";
import {
  getSettings,
  listPublicSalons,
  listPublicServices,
} from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SalonCard } from "@/components/salons/salon-card";
import { HeroSearchBar } from "@/components/home/hero-search-bar";
import { FaqSection } from "@/components/home/faq-section";
import { formatNPR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, popularServices, featuredSalons] = await Promise.all([
    getSettings(),
    listPublicServices(true),
    listPublicSalons({ featuredOnly: true }),
  ]);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="border-b border-[#E4E9E6] bg-[#FAF9F6]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-16 lg:py-20">
          <div className="md:col-span-7">
            <Badge variant="accent" className="mb-4 px-3 py-1">
              Lalitpur, Nepal · Cash After Service
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-[#17231E] sm:text-5xl lg:text-[52px] lg:leading-[1.1]">
              {settings.hero_heading}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#64736B] sm:text-lg">
              {settings.hero_subheading}
            </p>

            <HeroSearchBar areas={settings.allowed_areas} />

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#64736B]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#246B53]" />
                No account required
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#246B53]" />
                Simple 1-page request form
              </span>
              <span className="flex items-center gap-1.5">
                <Banknote className="h-4 w-4 text-[#246B53]" />
                Pay after service
              </span>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-[20px] border border-[#E4E9E6] bg-white p-2 shadow-[0_12px_36px_rgba(23,35,30,0.08)]">
              <img
                src="/images/hero-barber.jpg"
                alt="Barber giving a clean precision haircut in a modern Lalitpur studio"
                className="aspect-[4/3] w-full rounded-[14px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR SERVICES */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#17231E] sm:text-3xl">
              Popular Services
            </h2>
            <p className="mt-1.5 text-sm text-[#64736B]">
              Browse popular grooming services and transparent starting prices in NPR.
            </p>
          </div>
          <Button asChild variant="outline" className="h-10 sm:h-9 px-4 text-xs sm:text-sm w-fit">
            <Link href="/salons">
              Browse all salons
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {popularServices.map((service) => (
            <Link
              key={service.id}
              href={`/salons?search=${encodeURIComponent(service.name)}`}
              className="group"
            >
              <Card className="h-full overflow-hidden transition-shadow hover:shadow-[0_6px_20px_rgba(23,35,30,0.07)]">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF2EF]">
                  <img
                    src={service.image_url}
                    alt={service.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-semibold leading-snug text-[#17231E] group-hover:text-[#173D32]">
                    {service.name}
                  </h3>
                  <p className="mt-1.5 text-xs font-medium text-[#246B53]">
                    {service.starting_price_npr !== null &&
                    service.starting_price_npr !== undefined
                      ? `From ${formatNPR(service.starting_price_npr)}`
                      : "See salon menu"}
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED SALONS */}
      <section className="border-y border-[#E4E9E6] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#17231E] sm:text-3xl">
                Featured Salons in Lalitpur
              </h2>
              <p className="mt-1.5 text-sm text-[#64736B]">
                Browse salons and grooming studios across Lalitpur.
              </p>
            </div>
            <Button asChild variant="outline" className="h-10 sm:h-9 px-4 text-xs sm:text-sm w-fit">
              <Link href="/salons">
                View all listings
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredSalons.map((salon) => (
              <SalonCard key={salon.id} salon={salon} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOME SERVICE SECTION */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid items-center gap-10 rounded-[20px] border border-[#E4E9E6] bg-[#173D32] p-6 text-white sm:p-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <Badge className="bg-[#D8AD69]/20 text-[#D8AD69] border-[#D8AD69]/30 mb-4">
              At-Home Grooming
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Prefer grooming in the comfort of your home?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E4E9E6]/90 sm:text-base">
              Select Home Service on eligible salons during booking and provide your address and nearby landmark in Lalitpur. A flat travel fee of{" "}
              <span className="font-semibold text-[#D8AD69]">
                {formatNPR(settings.home_service_travel_fee_npr)}
              </span>{" "}
              is added once per booking — shown clearly before you submit.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild variant="accent" className="w-full sm:w-auto">
                <Link href="/salons?mode=home_service">
                  <Home className="h-4 w-4" />
                  Explore Home Service Salons
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full sm:w-auto border-white/30 bg-transparent text-white hover:bg-white/10"
              >
                <Link href="/book">Request Now</Link>
              </Button>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-white/15">
              <img
                src="/images/home-service.jpg"
                alt="Clean mobile barber kit arranged for at-home grooming service"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="border-t border-[#E4E9E6] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#17231E] sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-1.5 text-sm text-[#64736B]">
              Three simple steps — no sign-up, no clutter, no hidden fees.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Search,
                title: "Choose a salon & services",
                desc: "Explore salons across Lalitpur, review prices and estimated durations, and pick one or multiple services.",
              },
              {
                step: "02",
                icon: CalendarCheck,
                title: "Submit your booking request",
                desc: "Pick salon visit or home service, choose a preferred date and time within the next 14 days, and enter your details.",
              },
              {
                step: "03",
                icon: CheckCircle2,
                title: "Wait for confirmation",
                desc: "Receive your booking reference immediately. Our team reviews and confirms your appointment. Pay cash after service.",
              },
            ].map((item) => (
              <Card key={item.step} className="p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#173D32]/10 text-[#173D32]">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold tracking-wider text-[#D8AD69]">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-[#17231E]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64736B]">
                  {item.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#17231E] sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-1.5 text-sm text-[#64736B]">
            Quick answers about requesting appointments on con-nect.
          </p>
        </div>
        <FaqSection />
      </section>
    </div>
  );
}
