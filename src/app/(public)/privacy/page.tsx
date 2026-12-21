import { getSettings } from "@/lib/db";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-[#17231E]">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-[#64736B]">
        Last updated · {settings.site_name}
      </p>

      <Card className="mt-8 p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-[#64736B]">
        <p className="text-[#17231E]">{settings.privacy_content}</p>
        <div>
          <h2 className="text-base font-bold text-[#17231E]">
            Information We Collect
          </h2>
          <p className="mt-1.5">
            When submitting a booking request, we collect your full name, Nepali mobile number (+977), email address, service address (including district, municipality, ward, area/tole, and optional nearby landmark), preferred date and time, and selected services.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-[#17231E]">
            Access Control
          </h2>
          <p className="mt-1.5">
            Customer details are never exposed via public URLs or anonymous APIs. Only authenticated Super Admin staff can review booking records inside the protected dashboard.
          </p>
        </div>
      </Card>
    </div>
  );
}
