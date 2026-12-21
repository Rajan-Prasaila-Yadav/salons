"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Do I need to create an account to request an appointment?",
    a: "No. con-nect is designed to be as simple as filling out a short form. You can browse salons, pick your services, and submit a booking request without registering or logging in.",
  },
  {
    q: "How do I pay for my grooming service?",
    a: "Payment is strictly Cash After Service. There are no online payments or prepayments required when submitting your booking request.",
  },
  {
    q: "Is my selected time immediately confirmed?",
    a: "No. Every submission is an appointment request with an initial status of Pending. Our team reviews requests and confirms timing by contacting you.",
  },
  {
    q: "How does the home service travel fee work?",
    a: "Home service adds a flat travel fee once per booking (not per person or per service). The exact fee is displayed clearly before you submit your request.",
  },
  {
    q: "Can I book for more than one person?",
    a: "Yes. You can book for 1 to 5 people in a single request. The selected services apply to each person in the group.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#E4E9E6] rounded-2xl border border-[#E4E9E6] bg-white">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#17231E] hover:bg-[#FAF9F6]/60 sm:px-6 sm:text-base"
              aria-expanded={isOpen}
            >
              <span>{item.q}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-[#64736B] transition-transform duration-200",
                  isOpen && "rotate-180 text-[#173D32]"
                )}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-5 text-sm leading-relaxed text-[#64736B] sm:px-6">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
