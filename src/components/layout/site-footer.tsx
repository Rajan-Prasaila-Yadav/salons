import Link from "next/link";
import { MapPin, Mail, Phone, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import type { Settings } from "@/lib/types";

export function SiteFooter({ settings }: { settings: Settings }) {
  return (
    <footer className="border-t border-[#E4E9E6] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo
                siteName={settings.site_name}
                tagline={settings.tagline}
                showTagline
                size="md"
              />
            </Link>
            <p className="mt-3 text-sm text-[#64736B] leading-relaxed">
              {settings.tagline} Simple salon and home-grooming appointment requests across Lalitpur, Nepal.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#17231E]">Explore</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#64736B]">
              <li>
                <Link href="/salons" className="hover:text-[#173D32]">
                  Explore Salons
                </Link>
              </li>
              <li>
                <Link href="/#services" className="hover:text-[#173D32]">
                  Popular Services
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-[#173D32]">
                  Book an Appointment
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#173D32]">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#17231E]">Policies</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#64736B]">
              <li>
                <Link href="/contact" className="hover:text-[#173D32]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#173D32]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#173D32]">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-[#173D32]">
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#17231E]">Contact</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#64736B]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#246B53]" />
                <span>{settings.contact_address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#246B53]" />
                <a
                  href={`tel:${settings.contact_phone.replace(/\s+/g, "")}`}
                  className="hover:text-[#173D32]"
                >
                  {settings.contact_phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#246B53]" />
                <a
                  href="https://wa.me/9779825713535"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#173D32]"
                >
                  WhatsApp: +977 9825713535
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#246B53]" />
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="hover:text-[#173D32]"
                >
                  {settings.contact_email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E4E9E6] pt-6 text-xs text-[#64736B] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.site_name}. All rights reserved.
          </p>
          <p>
            Currency: NPR · Timezone: Asia/Kathmandu
          </p>
        </div>
      </div>
    </footer>
  );
}
