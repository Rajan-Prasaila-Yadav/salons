export type ServiceMode = "salon_visit" | "home_service";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "completed"
  | "cancelled"
  | "no_show";

export type PaymentStatus = "unpaid" | "paid";

export interface Settings {
  id: number;
  site_name: string;
  tagline: string;
  logo_url: string | null;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  home_service_travel_fee_npr: number;
  allowed_areas: string[];
  booking_interval_minutes: number;
  max_advance_days: number;
  working_hours_start: string;
  working_hours_end: string;
  hero_heading: string;
  hero_subheading: string;
  terms_content: string;
  privacy_content: string;
  demo_mode: boolean;
  updated_at?: string;
}

export interface Service {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  image_url: string;
  default_duration_minutes: number;
  is_popular: boolean;
  is_active: boolean;
  sort_order: number;
  starting_price_npr?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface SalonService {
  id: string;
  salon_id: string;
  service_id: string;
  service_name?: string;
  service_slug?: string;
  service_category?: string;
  service_description?: string;
  service_image_url?: string;
  price_npr: number;
  duration_minutes: number;
  is_price_verified: boolean;
  is_duration_verified: boolean;
  is_sample: boolean;
  notes?: string | null;
  is_active: boolean;
}

export interface Salon {
  id: string;
  slug: string;
  name: string;
  area: string;
  address: string;
  description: string;
  image_url: string;
  opening_hours: string | null;
  working_hours_verified: boolean;
  source_url: string | null;
  is_demo: boolean;
  demo_note: string | null;
  supports_salon_visit: boolean;
  supports_home_service: boolean;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  starting_price_npr?: number | null;
  services_count?: number;
  services?: SalonService[];
  created_at?: string;
  updated_at?: string;
}

export interface Customer {
  id: string;
  full_name: string;
  mobile_number: string;
  email: string;
  district: string;
  municipality: string;
  ward_number: string;
  area_tole: string;
  complete_address: string;
  alternative_phone?: string | null;
  booking_count?: number;
  last_booking_date?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface BookingItem {
  id: string;
  booking_id: string;
  salon_service_id: string | null;
  service_id: string | null;
  service_name: string;
  unit_price_npr: number;
  duration_minutes: number;
  quantity: number;
}

export interface Booking {
  id: string;
  reference_code: string;
  customer_id: string;
  customer_name?: string;
  customer_mobile?: string;
  customer_email?: string;
  salon_id: string;
  salon_name?: string;
  salon_area?: string;
  service_mode: ServiceMode;
  preferred_date: string;
  preferred_time: string;
  customer_count: number;
  district: string;
  municipality: string;
  ward_number: string;
  area_tole: string;
  complete_address: string;
  nearby_landmark?: string | null;
  alternative_phone?: string | null;
  special_instructions?: string | null;
  service_subtotal_npr: number;
  travel_fee_npr: number;
  total_price_npr: number;
  payment_method: "cash_after_service";
  payment_status: PaymentStatus;
  status: BookingStatus;
  admin_notes?: string | null;
  is_demo: boolean;
  items?: BookingItem[];
  created_at: string;
  updated_at?: string;
}

export interface OverviewMetrics {
  total_bookings: number;
  pending_bookings: number;
  confirmed_bookings: number;
  todays_appointments: number;
  completed_bookings: number;
  cancelled_bookings: number;
  active_salons: number;
  total_customers: number;
  completed_booking_value_npr: number;
  recent_bookings: Booking[];
  upcoming_appointments: Booking[];
  storage_mode: "postgres" | "local_demo";
}
