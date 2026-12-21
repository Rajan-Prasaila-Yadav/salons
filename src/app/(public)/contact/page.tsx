import { getSettings } from "@/lib/db";
import {
  ContactFormClient,
  ContactInfoSidebar,
} from "@/components/contact/contact-client";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#17231E]">
          Contact Us
        </h1>
        <p className="mt-2 text-sm text-[#64736B] sm:text-base">
          Questions about the con-nect booking experience or listing a salon? Send us a message.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <ContactFormClient />
        </div>
        <div className="md:col-span-5">
          <ContactInfoSidebar
            address={settings.contact_address}
            phone={settings.contact_phone}
            email={settings.contact_email}
          />
        </div>
      </div>
    </div>
  );
}
