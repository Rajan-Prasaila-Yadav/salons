import { getSettings } from "@/lib/db";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-[#17231E]">
        Terms and Conditions
      </h1>
      <p className="mt-2 text-sm text-[#64736B]">
        Last updated · {settings.site_name}
      </p>

      <Card className="mt-8 p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-[#64736B]">
        <p className="text-[#17231E]">{settings.terms_content}</p>
        <div>
          <h2 className="text-base font-bold text-[#17231E]">
            Appointment Requests & Pricing
          </h2>
          <p className="mt-1.5">
            Submitted bookings are requests pending confirmation. Service subtotals are calculated by multiplying the sum of selected service prices by the number of people (1–5). Any applicable home service travel fee is charged once per booking.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-[#17231E]">
            Payment Method
          </h2>
          <p className="mt-1.5">
            Payment is strictly Cash After Service. No online payments are requested or accepted on this website.
          </p>
        </div>
      </Card>
    </div>
  );
}
