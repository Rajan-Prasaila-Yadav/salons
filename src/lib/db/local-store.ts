import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DEFAULT_SETTINGS } from "../constants";
import type {
  Booking,
  BookingItem,
  Customer,
  Salon,
  SalonService,
  Service,
  Settings,
} from "../types";

export interface LocalDbSchema {
  settings: Settings;
  salons: Salon[];
  services: Service[];
  salon_services: SalonService[];
  customers: Customer[];
  bookings: Booking[];
  booking_items: BookingItem[];
  contact_messages: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    is_demo: boolean;
    created_at: string;
  }>;
  activity_logs: Array<{
    id: string;
    admin_email: string;
    action: string;
    entity_type: string;
    entity_id: string | null;
    details: Record<string, unknown>;
    created_at: string;
  }>;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "local-demo-db.json");

function uid() {
  return crypto.randomUUID();
}

function buildInitialData(): LocalDbSchema {
  const now = new Date().toISOString();

  const services: Service[] = [
    { id: "svc-mens-haircut", slug: "mens-haircut", name: "Men's Haircut", category: "Haircuts", description: "Clean tailored haircut finished to suit your style and hair texture.", image_url: "/images/service-haircut.jpg", default_duration_minutes: 30, is_popular: true, is_active: true, sort_order: 1 },
    { id: "svc-beard-trim", slug: "beard-trim", name: "Beard Trim", category: "Beard & Shave", description: "Precision beard shaping, line-up, and length balancing.", image_url: "/images/service-beard.jpg", default_duration_minutes: 20, is_popular: true, is_active: true, sort_order: 2 },
    { id: "svc-haircut-beard-combo", slug: "haircut-and-beard-combo", name: "Haircut and Beard Combo", category: "Combos", description: "Complete haircut paired with a sharp beard trim and outline.", image_url: "/images/service-combo.jpg", default_duration_minutes: 45, is_popular: true, is_active: true, sort_order: 3 },
    { id: "svc-clean-shave", slug: "clean-shave", name: "Clean Shave", category: "Beard & Shave", description: "Classic close shave with warm steam towel preparation.", image_url: "/images/service-shave.jpg", default_duration_minutes: 25, is_popular: true, is_active: true, sort_order: 4 },
    { id: "svc-hair-wash", slug: "hair-wash", name: "Hair Wash", category: "Hair Care", description: "Refreshing shampoo wash and conditioning rinse.", image_url: "/images/service-wash.jpg", default_duration_minutes: 15, is_popular: true, is_active: true, sort_order: 5 },
    { id: "svc-head-massage", slug: "head-massage", name: "Head Massage", category: "Wellness", description: "Relaxing scalp and neck massage to relieve daily tension.", image_url: "/images/service-head-massage.jpg", default_duration_minutes: 30, is_popular: true, is_active: true, sort_order: 6 },
    { id: "svc-facial", slug: "facial", name: "Facial", category: "Skin Care", description: "Deep cleansing facial care for refreshed, healthy skin.", image_url: "/images/service-facial.jpg", default_duration_minutes: 60, is_popular: true, is_active: true, sort_order: 7 },
    { id: "svc-hair-coloring", slug: "hair-coloring", name: "Hair Coloring", category: "Color & Styling", description: "Full or subtle hair color treatment tailored to your look.", image_url: "/images/service-coloring.jpg", default_duration_minutes: 60, is_popular: true, is_active: true, sort_order: 8 },
    { id: "svc-womens-haircut", slug: "womens-haircut", name: "Women's Haircut", category: "Haircuts", description: "Consultation, layered or blunt cut, and blow-dry finish.", image_url: "/images/service-womens.jpg", default_duration_minutes: 45, is_popular: true, is_active: true, sort_order: 9 },
    { id: "svc-hair-spa", slug: "hair-spa", name: "Hair Spa", category: "Hair Care", description: "Nourishing deep-conditioning hair spa treatment.", image_url: "/images/service-hair-spa.jpg", default_duration_minutes: 45, is_popular: true, is_active: true, sort_order: 10 },
    { id: "svc-haircut-no-wash", slug: "haircut-without-wash", name: "Haircut without wash", category: "Haircuts", description: "Precision dry or mist haircut without shampoo wash.", image_url: "/images/service-haircut.jpg", default_duration_minutes: 30, is_popular: false, is_active: true, sort_order: 11 },
    { id: "svc-haircut-wash", slug: "haircut-with-wash", name: "Haircut with wash", category: "Haircuts", description: "Precision haircut including refreshing wash and style finish.", image_url: "/images/service-haircut.jpg", default_duration_minutes: 40, is_popular: false, is_active: true, sort_order: 12 },
    { id: "svc-clean-shave-steam", slug: "clean-shave-with-steam", name: "Clean shave with steam", category: "Beard & Shave", description: "Traditional razor shave with soothing warm steam towel.", image_url: "/images/service-shave.jpg", default_duration_minutes: 30, is_popular: false, is_active: true, sort_order: 13 },
    { id: "svc-haircut-shave", slug: "haircut-and-shave", name: "Haircut and shave", category: "Combos", description: "Full haircut combined with a classic clean shave.", image_url: "/images/service-shave.jpg", default_duration_minutes: 55, is_popular: false, is_active: true, sort_order: 14 },
    { id: "svc-ladies-blowdry", slug: "ladies-haircut-blow-dry", name: "Ladies Haircut with Blow Dry", category: "Haircuts", description: "Custom women's cut completed with a smooth blow dry.", image_url: "/images/service-womens.jpg", default_duration_minutes: 50, is_popular: false, is_active: true, sort_order: 15 },
    { id: "svc-hair-trim", slug: "hair-trim", name: "Hair Trim", category: "Haircuts", description: "Neat maintenance trim to keep ends clean and healthy.", image_url: "/images/service-womens.jpg", default_duration_minutes: 25, is_popular: false, is_active: true, sort_order: 16 },
    { id: "svc-face-cleanup", slug: "classic-face-cleanup", name: "Classic Face Cleanup", category: "Skin Care", description: "Gentle cleansing, exfoliation, and hydration cleanup.", image_url: "/images/service-facial.jpg", default_duration_minutes: 40, is_popular: false, is_active: true, sort_order: 17 },
    { id: "svc-manicure", slug: "classic-manicure", name: "Classic Manicure", category: "Nails & Care", description: "Nail shaping, cuticle care, and hand hydration.", image_url: "/images/service-facial.jpg", default_duration_minutes: 35, is_popular: false, is_active: true, sort_order: 18 },
    { id: "svc-pedicure", slug: "classic-pedicure", name: "Classic Pedicure", category: "Nails & Care", description: "Foot soak, nail grooming, exfoliation, and moisturizing.", image_url: "/images/service-facial.jpg", default_duration_minutes: 45, is_popular: false, is_active: true, sort_order: 19 },
    { id: "svc-signature-haircut", slug: "signature-haircut", name: "Signature Haircut", category: "Haircuts", description: "Studio signature cut with detailed finishing and styling.", image_url: "/images/service-haircut.jpg", default_duration_minutes: 40, is_popular: false, is_active: true, sort_order: 20 },
  ];

  const salons: Salon[] = [
    {
      id: "sal-clippers",
      slug: "clippers-and-cue",
      name: "Clippers & Cue",
      area: "Jhamsikhel",
      address: "Jhamsikhel, Lalitpur",
      description: "Contemporary men's grooming studio in Jhamsikhel offering precision haircuts, steam shaves, head massages, and facial care.",
      image_url: "/images/salon-clippers.jpg",
      opening_hours: null,
      working_hours_verified: false,
      source_url: "https://www.clippersandcue.com/",
      is_demo: true,
      demo_note: "Reference listing using publicly listed service prices. Not a confirmed partner; durations and home service availability are sample data.",
      supports_salon_visit: true,
      supports_home_service: true,
      is_active: true,
      is_featured: true,
      sort_order: 1,
      created_at: now,
    },
    {
      id: "sal-aura",
      slug: "aura-unisex-salon",
      name: "AURA Unisex Salon",
      area: "Imadol",
      address: "Near Bhadrakali Petrol Pump, Gwarko-Lamatar Road, Imadol, Lalitpur",
      description: "Full-service unisex salon in Imadol providing haircuts, grooming combos, skin cleanup, and manicure/pedicure services.",
      image_url: "/images/salon-aura.jpg",
      opening_hours: "10 AM to 7 PM",
      working_hours_verified: true,
      source_url: "https://www.auraunisexsalon.com/",
      is_demo: true,
      demo_note: "Reference listing using publicly listed service prices and opening hours. Not a confirmed partner; durations and home service availability are sample data.",
      supports_salon_visit: true,
      supports_home_service: true,
      is_active: true,
      is_featured: true,
      sort_order: 2,
      created_at: now,
    },
    {
      id: "sal-kaarigar",
      slug: "kaarigar-studio",
      name: "KAARIGAR Studio",
      area: "Jhamsikhel",
      address: "Jhamsikhel, Lalitpur",
      description: "Boutique grooming studio in Jhamsikhel focused on crafted signature haircuts and modern men's styling.",
      image_url: "/images/salon-kaarigar.jpg",
      opening_hours: null,
      working_hours_verified: false,
      source_url: "https://kaarigar-1wp.pages.dev/services",
      is_demo: true,
      demo_note: "Reference listing using publicly listed Signature Haircut price. Not a confirmed partner; durations and opening hours are sample data.",
      supports_salon_visit: true,
      supports_home_service: false,
      is_active: true,
      is_featured: true,
      sort_order: 3,
      created_at: now,
    },
    {
      id: "sal-coffee",
      slug: "cuts-and-coffee",
      name: "Cuts and Coffee",
      area: "Kupondole",
      address: "Kupondole Heights Road, Lalitpur",
      description: "Relaxed neighborhood barber lounge on Kupondole Heights Road combining grooming care with a welcoming lounge atmosphere.",
      image_url: "/images/salon-coffee.jpg",
      opening_hours: null,
      working_hours_verified: false,
      source_url: "https://cutsandcoffee.com.np/",
      is_demo: true,
      demo_note: "Reference listing. Service prices and durations shown below are clearly marked sample data because verified public prices were not listed.",
      supports_salon_visit: true,
      supports_home_service: true,
      is_active: true,
      is_featured: true,
      sort_order: 4,
      created_at: now,
    },
  ];

  const salon_services: SalonService[] = [
    // Clippers & Cue
    { id: uid(), salon_id: "sal-clippers", service_id: "svc-haircut-no-wash", price_npr: 800, duration_minutes: 30, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-clippers", service_id: "svc-haircut-wash", price_npr: 1000, duration_minutes: 40, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-clippers", service_id: "svc-clean-shave-steam", price_npr: 500, duration_minutes: 30, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-clippers", service_id: "svc-haircut-shave", price_npr: 1400, duration_minutes: 55, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-clippers", service_id: "svc-head-massage", price_npr: 1200, duration_minutes: 30, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-clippers", service_id: "svc-facial", price_npr: 4000, duration_minutes: 60, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    // AURA Unisex Salon
    { id: uid(), salon_id: "sal-aura", service_id: "svc-mens-haircut", price_npr: 350, duration_minutes: 30, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-aura", service_id: "svc-haircut-beard-combo", price_npr: 500, duration_minutes: 45, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-aura", service_id: "svc-ladies-blowdry", price_npr: 800, duration_minutes: 50, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-aura", service_id: "svc-hair-trim", price_npr: 500, duration_minutes: 25, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-aura", service_id: "svc-face-cleanup", price_npr: 1500, duration_minutes: 40, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-aura", service_id: "svc-manicure", price_npr: 1200, duration_minutes: 35, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    { id: uid(), salon_id: "sal-aura", service_id: "svc-pedicure", price_npr: 1800, duration_minutes: 45, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    // KAARIGAR Studio
    { id: uid(), salon_id: "sal-kaarigar", service_id: "svc-signature-haircut", price_npr: 700, duration_minutes: 40, is_price_verified: true, is_duration_verified: false, is_sample: false, is_active: true },
    // Cuts and Coffee (sample data)
    { id: uid(), salon_id: "sal-coffee", service_id: "svc-mens-haircut", price_npr: 600, duration_minutes: 30, is_price_verified: false, is_duration_verified: false, is_sample: true, is_active: true },
    { id: uid(), salon_id: "sal-coffee", service_id: "svc-beard-trim", price_npr: 300, duration_minutes: 20, is_price_verified: false, is_duration_verified: false, is_sample: true, is_active: true },
    { id: uid(), salon_id: "sal-coffee", service_id: "svc-haircut-beard-combo", price_npr: 850, duration_minutes: 45, is_price_verified: false, is_duration_verified: false, is_sample: true, is_active: true },
    { id: uid(), salon_id: "sal-coffee", service_id: "svc-hair-wash", price_npr: 250, duration_minutes: 15, is_price_verified: false, is_duration_verified: false, is_sample: true, is_active: true },
    { id: uid(), salon_id: "sal-coffee", service_id: "svc-head-massage", price_npr: 700, duration_minutes: 30, is_price_verified: false, is_duration_verified: false, is_sample: true, is_active: true },
  ];

  return {
    settings: { ...DEFAULT_SETTINGS, updated_at: now },
    salons,
    services,
    salon_services,
    customers: [],
    bookings: [],
    booking_items: [],
    contact_messages: [],
    activity_logs: [],
  };
}

let memoryFallbackDb: LocalDbSchema | null = null;

export function readLocalDb(): LocalDbSchema {
  if (memoryFallbackDb) return memoryFallbackDb;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const seed = buildInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
      return seed;
    }
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw) as LocalDbSchema;
  } catch {
    // Vercel serverless has a read-only filesystem — fall back safely to in-memory seed
    if (!memoryFallbackDb) {
      memoryFallbackDb = buildInitialData();
    }
    return memoryFallbackDb;
  }
}

export function writeLocalDb(data: LocalDbSchema): void {
  memoryFallbackDb = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Ignore read-only filesystem error on serverless
  }
}
