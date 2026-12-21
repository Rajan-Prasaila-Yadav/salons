export const APP_TIMEZONE = "Asia/Kathmandu";
export const APP_CURRENCY = "NPR";
export const COUNTRY_CODE = "+977";

export const LALITPUR_AREAS = [
  "Jawalakhel",
  "Pulchowk",
  "Jhamsikhel",
  "Patan",
  "Sanepa",
  "Kupondole",
  "Lagankhel",
  "Satdobato",
  "Imadol",
] as const;

export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "rejected",
  "completed",
  "cancelled",
  "no_show",
] as const;

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  rejected: "Rejected",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No Show",
};

export const BOOKING_STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  completed: "bg-[#173D32]/10 text-[#173D32] border-[#173D32]/20",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  no_show: "bg-orange-50 text-orange-800 border-orange-200",
};

export const PAYMENT_STATUSES = ["unpaid", "paid"] as const;

export const SERVICE_MODES = [
  {
    value: "salon_visit",
    label: "Visit Salon",
    description: "Head to the salon at your requested time.",
  },
  {
    value: "home_service",
    label: "Home Service",
    description: "Request grooming care at your address in Lalitpur.",
  },
] as const;

export const PHONE_REGEX = /^(97|98)[0-9]{8}$/;

export const DEFAULT_SETTINGS = {
  id: 1,
  site_name: "con-nect",
  tagline: "Services, Connected.",
  logo_url: null as string | null,
  contact_email: "aurahi794@gmail.com",
  contact_phone: "+977 9825713535",
  contact_address: "Lalitpur, Bagmati Province, Nepal",
  home_service_travel_fee_npr: 150,
  allowed_areas: [...LALITPUR_AREAS],
  booking_interval_minutes: 30,
  max_advance_days: 14,
  working_hours_start: "09:00",
  working_hours_end: "19:00",
  hero_heading: "Your next great haircut starts here.",
  hero_subheading:
    "Discover salons in Lalitpur and request your appointment at the salon or in the comfort of your home.",
  terms_content:
    "All booking submissions on con-nect are appointment requests and require confirmation. Prices are displayed in NPR. Payment is Cash After Service only. No online payments are processed on this platform.",
  privacy_content:
    "When you submit a booking request on con-nect, we collect your name, phone number, email address, and service address solely to process and manage your appointment request. Customer information is restricted to authorized staff and is never exposed through public URLs.",
  demo_mode: false,
};
