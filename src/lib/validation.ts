import { z } from "zod";
import { PHONE_REGEX } from "./constants";

export const mobileSchema = z
  .string()
  .trim()
  .regex(
    PHONE_REGEX,
    "Enter a valid 10-digit Nepali mobile number starting with 97 or 98."
  );

export const bookingCreateSchema = z
  .object({
    salon_id: z.string().min(1, "Please select a salon."),
    service_ids: z
      .array(z.string().min(1))
      .min(1, "Please select at least one service."),
    service_mode: z.enum(["salon_visit", "home_service"]),
    preferred_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid preferred date."),
    preferred_time: z
      .string()
      .regex(/^\d{2}:\d{2}$/, "Please choose a valid preferred time."),
    customer_count: z.coerce
      .number()
      .int()
      .min(1, "Minimum 1 customer.")
      .max(5, "Maximum 5 customers per booking."),
    full_name: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(120, "Name is too long."),
    mobile_number: mobileSchema,
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .max(160),
    district: z.string().trim().min(2, "District is required.").max(80),
    municipality: z
      .string()
      .trim()
      .min(2, "Municipality is required.")
      .max(100),
    ward_number: z.string().trim().min(1, "Ward number is required.").max(20),
    area_tole: z.string().trim().min(2, "Area or Tole is required.").max(120),
    complete_address: z
      .string()
      .trim()
      .min(5, "Please enter your complete address.")
      .max(300),
    nearby_landmark: z.string().trim().max(200).optional(),
    alternative_phone: z
      .string()
      .trim()
      .optional()
      .refine((v) => !v || v === "" || PHONE_REGEX.test(v), {
        message: "Alternative phone must be 10 digits starting with 97 or 98.",
      }),
    special_instructions: z.string().trim().max(500).optional(),
    agreed_terms: z.boolean().refine((v) => v === true, {
      message: "You must agree to the booking terms to continue.",
    }),
    agreed_privacy: z.boolean().refine((v) => v === true, {
      message: "You must consent to contact info usage for processing this request.",
    }),
  })
  .superRefine((val, ctx) => {
    if (
      val.service_mode === "home_service" &&
      (!val.nearby_landmark || val.nearby_landmark.trim().length < 2)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["nearby_landmark"],
        message: "Nearby landmark is required for home service.",
      });
    }
  });

export type BookingCreateInput = z.infer<typeof bookingCreateSchema>;

export const bookingUpdateSchema = z.object({
  status: z
    .enum(["pending", "confirmed", "rejected", "completed", "cancelled", "no_show"])
    .optional(),
  payment_status: z.enum(["unpaid", "paid"]).optional(),
  preferred_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  preferred_time: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  admin_notes: z.string().max(1000).optional(),
});

export const salonUpsertSchema = z.object({
  name: z.string().trim().min(2).max(120),
  area: z.string().trim().min(2).max(80),
  address: z.string().trim().min(3).max(240),
  description: z.string().trim().max(1000).default(""),
  image_url: z.string().trim().min(1).default("/images/salon-clippers.jpg"),
  opening_hours: z.string().trim().max(120).nullable().optional(),
  working_hours_verified: z.boolean().default(false),
  source_url: z.string().trim().max(300).nullable().optional(),
  is_demo: z.boolean().default(false),
  demo_note: z.string().trim().max(400).nullable().optional(),
  supports_salon_visit: z.boolean().default(true),
  supports_home_service: z.boolean().default(false),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export const serviceUpsertSchema = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80).default("Hair & Grooming"),
  description: z.string().trim().max(500).default(""),
  image_url: z.string().trim().min(1).default("/images/service-haircut.jpg"),
  default_duration_minutes: z.coerce.number().int().min(5).max(300).default(30),
  is_popular: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const salonServicePriceSchema = z.object({
  salon_id: z.string().min(1),
  service_id: z.string().min(1),
  price_npr: z.coerce.number().int().min(0).max(100000),
  duration_minutes: z.coerce.number().int().min(5).max(300).default(30),
  is_price_verified: z.boolean().default(false),
  is_sample: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const settingsUpdateSchema = z.object({
  site_name: z.string().trim().min(2).max(80).optional(),
  tagline: z.string().trim().min(2).max(140).optional(),
  logo_url: z.string().trim().max(300).nullable().optional(),
  contact_email: z.string().trim().email().max(160).optional(),
  contact_phone: z.string().trim().min(5).max(40).optional(),
  contact_address: z.string().trim().min(3).max(200).optional(),
  home_service_travel_fee_npr: z.coerce.number().int().min(0).max(10000).optional(),
  allowed_areas: z.array(z.string().trim().min(2)).min(1).optional(),
  booking_interval_minutes: z.coerce
    .number()
    .int()
    .refine((v) => v === 15 || v === 30 || v === 60)
    .optional(),
  max_advance_days: z.coerce.number().int().min(1).max(60).optional(),
  working_hours_start: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  working_hours_end: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  hero_heading: z.string().trim().min(4).max(180).optional(),
  hero_subheading: z.string().trim().min(4).max(320).optional(),
  terms_content: z.string().max(10000).optional(),
  privacy_content: z.string().max(10000).optional(),
  demo_mode: z.boolean().optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(20).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please include a short message (at least 10 characters).")
    .max(2000),
});
