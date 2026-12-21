import Link from "next/link";
import { ShieldCheck, Clock, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-[#17231E] sm:text-4xl">
        About con-nect
      </h1>
      <p className="mt-2 text-lg font-medium text-[#246B53]">
        Services, Connected.
      </p>
      <p className="mt-5 text-base leading-relaxed text-[#64736B]">
        con-nect is a focused salon and barber appointment booking platform designed for Lalitpur, Nepal. Our goal is to make browsing grooming services and requesting an appointment feel as effortless as completing a clean single-page form — with no account barriers, no hidden fees, and clear NPR pricing.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {[
          {
            icon: Clock,
            title: "Simple Booking",
            desc: "Browse menus, choose multiple services, and submit your request without creating an account.",
          },
          {
            icon: MapPin,
            title: "Built for Lalitpur",
            desc: "Tailored for Jawalakhel, Pulchowk, Jhamsikhel, Patan, Sanepa, Kupondole, Lagankhel, Satdobato, and Imadol.",
          },
          {
            icon: ShieldCheck,
            title: "Transparent & Safe",
            desc: "Cash After Service only, Asia/Kathmandu scheduling, and strict protection of customer details.",
          },
        ].map((item) => (
          <Card key={item.title} className="p-5">
            <item.icon className="h-6 w-6 text-[#173D32]" />
            <h2 className="mt-3 text-base font-bold text-[#17231E]">
              {item.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64736B]">
              {item.desc}
            </p>
          </Card>
        ))}
      </div>

      <div className="mt-8">
        <Button asChild size="lg">
          <Link href="/salons">Explore Salons</Link>
        </Button>
      </div>
    </div>
  );
}
