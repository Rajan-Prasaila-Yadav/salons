import crypto from "node:crypto";
import { DEFAULT_SETTINGS } from "../constants";
import type {
  Booking,
  BookingItem,
  BookingStatus,
  Customer,
  OverviewMetrics,
  PaymentStatus,
  Salon,
  SalonService,
  Service,
  Settings,
} from "../types";
import type { BookingCreateInput } from "../validation";
import {
  addDaysToDateString,
  generateReferenceCode,
  getKathmanduNowTime,
  getKathmanduToday,
  slugify,
} from "../utils";
import { getPool, isPostgresConfigured, query } from "./pg";
import { readLocalDb, writeLocalDb } from "./local-store";
import {
  getSupabaseAdminClient,
  getSupabasePublicServerClient,
} from "../supabase/admin";

export type StorageMode = "postgres" | "local_demo";

let pgCheckedAt = 0;
let pgAvailableCache = false;

async function canUsePostgres(): Promise<boolean> {
  if (!isPostgresConfigured()) return false;
  const now = Date.now();
  if (now - pgCheckedAt < 15000) return pgAvailableCache;
  try {
    await query("SELECT 1");
    pgAvailableCache = true;
    pgCheckedAt = now;
    return true;
  } catch {
    pgAvailableCache = false;
    pgCheckedAt = now;
    return false;
  }
}

export async function getStorageMode(): Promise<StorageMode> {
  return (await canUsePostgres()) ? "postgres" : "local_demo";
}

function mapSettingsRow(row: Record<string, unknown>): Settings {
  return {
    id: Number(row.id ?? 1),
    site_name: String(row.site_name ?? DEFAULT_SETTINGS.site_name),
    tagline: String(row.tagline ?? DEFAULT_SETTINGS.tagline),
    logo_url: (row.logo_url as string | null) ?? null,
    contact_email: String(row.contact_email ?? DEFAULT_SETTINGS.contact_email),
    contact_phone: String(row.contact_phone ?? DEFAULT_SETTINGS.contact_phone),
    contact_address: String(row.contact_address ?? DEFAULT_SETTINGS.contact_address),
    home_service_travel_fee_npr: Number(
      row.home_service_travel_fee_npr ?? DEFAULT_SETTINGS.home_service_travel_fee_npr
    ),
    allowed_areas: Array.isArray(row.allowed_areas)
      ? (row.allowed_areas as string[])
      : DEFAULT_SETTINGS.allowed_areas,
    booking_interval_minutes: Number(
      row.booking_interval_minutes ?? DEFAULT_SETTINGS.booking_interval_minutes
    ),
    max_advance_days: Number(row.max_advance_days ?? DEFAULT_SETTINGS.max_advance_days),
    working_hours_start: String(
      row.working_hours_start ?? DEFAULT_SETTINGS.working_hours_start
    ),
    working_hours_end: String(
      row.working_hours_end ?? DEFAULT_SETTINGS.working_hours_end
    ),
    hero_heading: String(row.hero_heading ?? DEFAULT_SETTINGS.hero_heading),
    hero_subheading: String(row.hero_subheading ?? DEFAULT_SETTINGS.hero_subheading),
    terms_content: String(row.terms_content ?? DEFAULT_SETTINGS.terms_content),
    privacy_content: String(row.privacy_content ?? DEFAULT_SETTINGS.privacy_content),
    demo_mode: Boolean(row.demo_mode ?? true),
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function getSettings(): Promise<Settings> {
  if (await canUsePostgres()) {
    try {
      const res = await query("SELECT * FROM settings WHERE id = 1 LIMIT 1");
      if (res.rowCount && res.rows[0]) {
        return mapSettingsRow(res.rows[0]);
      }
      return { ...DEFAULT_SETTINGS };
    } catch {
      // fall through to Supabase HTTPS
    }
  }
  const sb = getSupabaseAdminClient() || getSupabasePublicServerClient();
  if (sb) {
    try {
      const { data } = await sb.from("settings").select("*").eq("id", 1).maybeSingle();
      if (data) return mapSettingsRow(data as Record<string, unknown>);
    } catch {
      // fall through
    }
  }
  return readLocalDb().settings;
}

export async function updateSettings(
  patch: Partial<Settings>,
  adminEmail: string
): Promise<Settings> {
  const sb = getSupabaseAdminClient();
  if (sb) {
    const current = await getSettings();
    const merged: Settings = { ...current, ...patch, id: 1 };
    const { data, error } = await sb
      .from("settings")
      .upsert(
        {
          id: 1,
          site_name: merged.site_name,
          tagline: merged.tagline,
          logo_url: merged.logo_url,
          contact_email: merged.contact_email,
          contact_phone: merged.contact_phone,
          contact_address: merged.contact_address,
          home_service_travel_fee_npr: merged.home_service_travel_fee_npr,
          allowed_areas: merged.allowed_areas,
          booking_interval_minutes: merged.booking_interval_minutes,
          max_advance_days: merged.max_advance_days,
          working_hours_start: merged.working_hours_start,
          working_hours_end: merged.working_hours_end,
          hero_heading: merged.hero_heading,
          hero_subheading: merged.hero_subheading,
          terms_content: merged.terms_content,
          privacy_content: merged.privacy_content,
          demo_mode: merged.demo_mode,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select("*")
      .single();
    if (error) throw error;
    await logActivity(adminEmail, "update_settings", "settings", "1", {
      fields: Object.keys(patch),
    });
    return mapSettingsRow(data as Record<string, unknown>);
  }

  if (await canUsePostgres()) {
    const current = await getSettings();
    const merged: Settings = {
      ...current,
      ...patch,
      id: 1,
    };
    const res = await query(
      `INSERT INTO settings (
        id, site_name, tagline, logo_url, contact_email, contact_phone, contact_address,
        home_service_travel_fee_npr, allowed_areas, booking_interval_minutes,
        max_advance_days, working_hours_start, working_hours_end,
        hero_heading, hero_subheading, terms_content, privacy_content, demo_mode, updated_at
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        site_name = EXCLUDED.site_name,
        tagline = EXCLUDED.tagline,
        logo_url = EXCLUDED.logo_url,
        contact_email = EXCLUDED.contact_email,
        contact_phone = EXCLUDED.contact_phone,
        contact_address = EXCLUDED.contact_address,
        home_service_travel_fee_npr = EXCLUDED.home_service_travel_fee_npr,
        allowed_areas = EXCLUDED.allowed_areas,
        booking_interval_minutes = EXCLUDED.booking_interval_minutes,
        max_advance_days = EXCLUDED.max_advance_days,
        working_hours_start = EXCLUDED.working_hours_start,
        working_hours_end = EXCLUDED.working_hours_end,
        hero_heading = EXCLUDED.hero_heading,
        hero_subheading = EXCLUDED.hero_subheading,
        terms_content = EXCLUDED.terms_content,
        privacy_content = EXCLUDED.privacy_content,
        demo_mode = EXCLUDED.demo_mode,
        updated_at = NOW()
      RETURNING *`,
      [
        merged.site_name,
        merged.tagline,
        merged.logo_url,
        merged.contact_email,
        merged.contact_phone,
        merged.contact_address,
        merged.home_service_travel_fee_npr,
        JSON.stringify(merged.allowed_areas),
        merged.booking_interval_minutes,
        merged.max_advance_days,
        merged.working_hours_start,
        merged.working_hours_end,
        merged.hero_heading,
        merged.hero_subheading,
        merged.terms_content,
        merged.privacy_content,
        merged.demo_mode,
      ]
    );
    await logActivity(adminEmail, "update_settings", "settings", "1", {
      fields: Object.keys(patch),
    });
    return mapSettingsRow(res.rows[0]);
  }
  const db = readLocalDb();
  db.settings = { ...db.settings, ...patch, id: 1, updated_at: new Date().toISOString() };
  writeLocalDb(db);
  return db.settings;
}

export async function listPublicSalons(filters?: {
  search?: string;
  area?: string;
  mode?: string;
  sort?: string;
  featuredOnly?: boolean;
}): Promise<Salon[]> {
  let salons: Salon[] = [];

  if (await canUsePostgres()) {
    const res = await query(`
      SELECT s.*,
        COALESCE(MIN(ss.price_npr) FILTER (WHERE ss.is_active = TRUE), NULL) AS starting_price_npr,
        COUNT(ss.id) FILTER (WHERE ss.is_active = TRUE)::int AS services_count
      FROM salons s
      LEFT JOIN salon_services ss ON ss.salon_id = s.id AND ss.is_active = TRUE
      WHERE s.is_active = TRUE
      GROUP BY s.id
      ORDER BY s.sort_order ASC, s.name ASC
    `);
    const ssRes = await query(`
      SELECT ss.*, sv.name AS service_name, sv.slug AS service_slug, sv.category AS service_category
      FROM salon_services ss
      JOIN services sv ON sv.id = ss.service_id
      WHERE ss.is_active = TRUE AND sv.is_active = TRUE
      ORDER BY sv.sort_order ASC
    `);
    const bySalon = new Map<string, SalonService[]>();
    for (const r of ssRes.rows) {
      const list = bySalon.get(r.salon_id) || [];
      list.push({
        id: r.id,
        salon_id: r.salon_id,
        service_id: r.service_id,
        service_name: r.service_name,
        service_slug: r.service_slug,
        service_category: r.service_category,
        price_npr: Number(r.price_npr),
        duration_minutes: Number(r.duration_minutes),
        is_price_verified: Boolean(r.is_price_verified),
        is_duration_verified: Boolean(r.is_duration_verified),
        is_sample: Boolean(r.is_sample),
        notes: r.notes,
        is_active: Boolean(r.is_active),
      });
      bySalon.set(r.salon_id, list);
    }

    salons = res.rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      area: r.area,
      address: r.address,
      description: r.description,
      image_url: r.image_url,
      opening_hours: r.opening_hours,
      working_hours_verified: Boolean(r.working_hours_verified),
      source_url: r.source_url,
      is_demo: Boolean(r.is_demo),
      demo_note: r.demo_note,
      supports_salon_visit: Boolean(r.supports_salon_visit),
      supports_home_service: Boolean(r.supports_home_service),
      is_active: Boolean(r.is_active),
      is_featured: Boolean(r.is_featured),
      sort_order: Number(r.sort_order ?? 0),
      starting_price_npr:
        r.starting_price_npr !== null && r.starting_price_npr !== undefined
          ? Number(r.starting_price_npr)
          : null,
      services_count: Number(r.services_count ?? 0),
      services: bySalon.get(r.id) || [],
    }));
  } else {
    const sb = getSupabaseAdminClient() || getSupabasePublicServerClient();
    if (sb) {
      try {
        const [{ data: sRows }, { data: ssRows }, { data: svRows }] =
          await Promise.all([
            sb
              .from("salons")
              .select("*")
              .eq("is_active", true)
              .order("sort_order", { ascending: true }),
            sb.from("salon_services").select("*").eq("is_active", true),
            sb.from("services").select("*").eq("is_active", true),
          ]);
        if (sRows && sRows.length > 0) {
          const svMap = new Map<string, Record<string, unknown>>();
          for (const sv of svRows || []) {
            svMap.set(String(sv.id), sv as Record<string, unknown>);
          }
          salons = sRows.map((s) => {
            const offered = (ssRows || [])
              .filter((ss) => ss.salon_id === s.id)
              .map((ss) => {
                const sv = svMap.get(String(ss.service_id));
                return {
                  id: String(ss.id),
                  salon_id: String(ss.salon_id),
                  service_id: String(ss.service_id),
                  service_name: String(sv?.name ?? "Service"),
                  service_slug: String(sv?.slug ?? ""),
                  service_category: String(sv?.category ?? ""),
                  price_npr: Number(ss.price_npr),
                  duration_minutes: Number(ss.duration_minutes),
                  is_price_verified: Boolean(ss.is_price_verified),
                  is_duration_verified: Boolean(ss.is_duration_verified),
                  is_sample: Boolean(ss.is_sample),
                  notes: (ss.notes as string | null) ?? null,
                  is_active: Boolean(ss.is_active),
                };
              });
            const prices = offered.map((o) => o.price_npr);
            return {
              id: String(s.id),
              slug: String(s.slug),
              name: String(s.name),
              area: String(s.area),
              address: String(s.address),
              description: String(s.description || ""),
              image_url: String(s.image_url || "/images/salon-clippers.jpg"),
              opening_hours: (s.opening_hours as string | null) ?? null,
              working_hours_verified: Boolean(s.working_hours_verified),
              source_url: (s.source_url as string | null) ?? null,
              is_demo: Boolean(s.is_demo),
              demo_note: (s.demo_note as string | null) ?? null,
              supports_salon_visit: Boolean(s.supports_salon_visit),
              supports_home_service: Boolean(s.supports_home_service),
              is_active: Boolean(s.is_active),
              is_featured: Boolean(s.is_featured),
              sort_order: Number(s.sort_order ?? 0),
              starting_price_npr: prices.length ? Math.min(...prices) : null,
              services_count: offered.length,
              services: offered,
            };
          });
        }
      } catch {
        // fall through to read-only-safe local store
      }
    }
    if (salons.length === 0) {
      const db = readLocalDb();
      salons = db.salons
        .filter((s) => s.is_active)
        .map((s) => {
          const offered = db.salon_services
            .filter((ss) => ss.salon_id === s.id && ss.is_active)
            .map((ss) => {
              const sv = db.services.find((x) => x.id === ss.service_id);
              return {
                ...ss,
                service_name: sv?.name ?? "Service",
                service_slug: sv?.slug ?? "",
                service_category: sv?.category ?? "",
              };
            });
          const prices = offered.map((o) => o.price_npr);
          return {
            ...s,
            starting_price_npr: prices.length ? Math.min(...prices) : null,
            services_count: offered.length,
            services: offered,
          };
        })
        .sort((a, b) => a.sort_order - b.sort_order);
    }
  }

  if (filters?.featuredOnly) {
    salons = salons.filter((s) => s.is_featured);
  }
  if (filters?.area && filters.area !== "all" && filters.area !== "Lalitpur") {
    const a = filters.area.toLowerCase();
    salons = salons.filter((s) => s.area.toLowerCase() === a);
  }
  if (filters?.mode === "home_service") {
    salons = salons.filter((s) => s.supports_home_service);
  } else if (filters?.mode === "salon_visit") {
    salons = salons.filter((s) => s.supports_salon_visit);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    salons = salons.filter((s) => {
      const matchSalon =
        s.name.toLowerCase().includes(q) ||
        s.area.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q);
      const matchService = (s.services || []).some((sv) =>
        (sv.service_name || "").toLowerCase().includes(q)
      );
      return matchSalon || matchService;
    });
  }
  if (filters?.sort === "price_asc") {
    salons.sort(
      (a, b) => (a.starting_price_npr ?? Infinity) - (b.starting_price_npr ?? Infinity)
    );
  } else if (filters?.sort === "price_desc") {
    salons.sort(
      (a, b) => (b.starting_price_npr ?? -1) - (a.starting_price_npr ?? -1)
    );
  }

  return salons;
}

export async function getPublicSalonBySlug(slug: string): Promise<Salon | null> {
  const all = await listPublicSalons();
  return all.find((s) => s.slug === slug || s.id === slug) || null;
}

export async function listPublicServices(popularOnly = false): Promise<Service[]> {
  if (await canUsePostgres()) {
    const res = await query(
      `SELECT sv.*,
        MIN(ss.price_npr) FILTER (WHERE ss.is_active = TRUE) AS any_min_price
       FROM services sv
       LEFT JOIN salon_services ss ON ss.service_id = sv.id AND ss.is_active = TRUE
       WHERE sv.is_active = TRUE ${popularOnly ? "AND sv.is_popular = TRUE" : ""}
       GROUP BY sv.id
       ORDER BY sv.sort_order ASC, sv.name ASC`
    );
    return res.rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      category: r.category,
      description: r.description,
      image_url: r.image_url,
      default_duration_minutes: Number(r.default_duration_minutes),
      is_popular: Boolean(r.is_popular),
      is_active: Boolean(r.is_active),
      sort_order: Number(r.sort_order ?? 0),
      starting_price_npr:
        r.any_min_price !== null && r.any_min_price !== undefined
          ? Number(r.any_min_price)
          : null,
    }));
  }
  const sb = getSupabaseAdminClient() || getSupabasePublicServerClient();
  if (sb) {
    try {
      let q = sb
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (popularOnly) q = q.eq("is_popular", true);
      const [{ data: svRows }, { data: ssRows }] = await Promise.all([
        q,
        sb.from("salon_services").select("service_id, price_npr").eq("is_active", true),
      ]);
      if (svRows && svRows.length > 0) {
        return svRows.map((sv) => {
          const prices = (ssRows || [])
            .filter((ss) => ss.service_id === sv.id)
            .map((ss) => Number(ss.price_npr));
          return {
            id: String(sv.id),
            slug: String(sv.slug),
            name: String(sv.name),
            category: String(sv.category),
            description: String(sv.description || ""),
            image_url: String(sv.image_url || "/images/service-haircut.jpg"),
            default_duration_minutes: Number(sv.default_duration_minutes || 30),
            is_popular: Boolean(sv.is_popular),
            is_active: Boolean(sv.is_active),
            sort_order: Number(sv.sort_order ?? 0),
            starting_price_npr: prices.length ? Math.min(...prices) : null,
          };
        });
      }
    } catch {
      // fall through
    }
  }
  const db = readLocalDb();
  return db.services
    .filter((sv) => sv.is_active && (!popularOnly || sv.is_popular))
    .map((sv) => {
      const verifiedPrices = db.salon_services
        .filter((ss) => ss.service_id === sv.id && ss.is_active && ss.is_price_verified)
        .map((ss) => ss.price_npr);
      return {
        ...sv,
        starting_price_npr: verifiedPrices.length ? Math.min(...verifiedPrices) : null,
      };
    })
    .sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Creates a validated booking with INDEPENDENT server-side price calculation.
 */
export async function createBooking(
  input: BookingCreateInput
): Promise<{ booking: Booking; storage_mode: StorageMode }> {
  const settings = await getSettings();

  // Validate date/time against Asia/Kathmandu timezone
  const today = getKathmanduToday();
  const maxDate = addDaysToDateString(today, settings.max_advance_days || 14);
  if (input.preferred_date < today) {
    throw new Error("Preferred date cannot be in the past.");
  }
  if (input.preferred_date > maxDate) {
    throw new Error(
      `Preferred date must be within the next ${settings.max_advance_days || 14} days.`
    );
  }
  if (input.preferred_date === today) {
    const nowTime = getKathmanduNowTime();
    if (input.preferred_time <= nowTime) {
      throw new Error("Please select a future time slot for today (Asia/Kathmandu).");
    }
  }

  const uniqueServiceIds = Array.from(new Set(input.service_ids));

  // Prefer Supabase HTTPS (reliable on Vercel IPv4 serverless)
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data: salon, error: sErr } = await sb
      .from("salons")
      .select("*")
      .eq("id", input.salon_id)
      .eq("is_active", true)
      .maybeSingle();
    if (sErr) throw sErr;
    if (!salon) {
      throw new Error("Selected salon is no longer available.");
    }
    if (input.service_mode === "home_service" && !salon.supports_home_service) {
      throw new Error("Home service is not available for the selected salon.");
    }
    if (input.service_mode === "salon_visit" && !salon.supports_salon_visit) {
      throw new Error("Salon visit is not available for the selected salon.");
    }

    const [{ data: ssAll, error: ssErr }, { data: svAll, error: svErr }] =
      await Promise.all([
        sb
          .from("salon_services")
          .select("id, service_id, price_npr, duration_minutes, is_active")
          .eq("salon_id", input.salon_id)
          .eq("is_active", true),
        sb.from("services").select("id, name, is_active").eq("is_active", true),
      ]);
    if (ssErr) throw ssErr;
    if (svErr) throw svErr;

    const svMap = new Map((svAll || []).map((sv) => [String(sv.id), sv]));
    const matched = (ssAll || []).filter(
      (ss) =>
        svMap.has(String(ss.service_id)) &&
        (uniqueServiceIds.includes(String(ss.id)) ||
          uniqueServiceIds.includes(String(ss.service_id)))
    );
    if (matched.length === 0) {
      throw new Error("Please select at least one valid service offered by this salon.");
    }

    const unitSum = matched.reduce((acc, r) => acc + Number(r.price_npr), 0);
    const serviceSubtotal = unitSum * input.customer_count;
    const travelFee =
      input.service_mode === "home_service"
        ? Number(settings.home_service_travel_fee_npr || 0)
        : 0;
    const totalPrice = serviceSubtotal + travelFee;

    // Duplicate protection (same mobile, salon, date, time, total within 60s)
    const { data: existingCust } = await sb
      .from("customers")
      .select("id")
      .eq("mobile_number", input.mobile_number)
      .maybeSingle();
    if (existingCust) {
      const sixtyAgo = new Date(Date.now() - 60_000).toISOString();
      const { data: dup } = await sb
        .from("bookings")
        .select("id")
        .eq("customer_id", existingCust.id)
        .eq("salon_id", input.salon_id)
        .eq("preferred_date", input.preferred_date)
        .eq("preferred_time", input.preferred_time)
        .eq("total_price_npr", totalPrice)
        .gt("created_at", sixtyAgo)
        .limit(1);
      if (dup && dup.length > 0) {
        throw new Error(
          "A matching booking request was just submitted. Please wait a moment before submitting again."
        );
      }
    }

    const { data: customer, error: cErr } = await sb
      .from("customers")
      .upsert(
        {
          full_name: input.full_name,
          mobile_number: input.mobile_number,
          email: input.email,
          district: input.district,
          municipality: input.municipality,
          ward_number: input.ward_number,
          area_tole: input.area_tole,
          complete_address: input.complete_address,
          alternative_phone: input.alternative_phone || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "mobile_number" }
      )
      .select("*")
      .single();
    if (cErr) throw cErr;

    const refCode = generateReferenceCode();
    const { data: bRow, error: bErr } = await sb
      .from("bookings")
      .insert({
        reference_code: refCode,
        customer_id: customer.id,
        salon_id: salon.id,
        service_mode: input.service_mode,
        preferred_date: input.preferred_date,
        preferred_time: input.preferred_time,
        customer_count: input.customer_count,
        district: input.district,
        municipality: input.municipality,
        ward_number: input.ward_number,
        area_tole: input.area_tole,
        complete_address: input.complete_address,
        nearby_landmark: input.nearby_landmark || null,
        alternative_phone: input.alternative_phone || null,
        special_instructions: input.special_instructions || null,
        service_subtotal_npr: serviceSubtotal,
        travel_fee_npr: travelFee,
        total_price_npr: totalPrice,
        payment_method: "cash_after_service",
        payment_status: "unpaid",
        status: "pending",
        is_demo: Boolean(settings.demo_mode),
        agreed_terms: true,
        agreed_privacy: true,
      })
      .select("*")
      .single();
    if (bErr) throw bErr;

    const itemRows = matched.map((r) => ({
      booking_id: bRow.id,
      salon_service_id: r.id,
      service_id: r.service_id,
      service_name: String(svMap.get(String(r.service_id))?.name ?? "Service"),
      unit_price_npr: Number(r.price_npr),
      duration_minutes: Number(r.duration_minutes),
      quantity: input.customer_count,
    }));
    const { data: insertedItems, error: iErr } = await sb
      .from("booking_items")
      .insert(itemRows)
      .select("*");
    if (iErr) throw iErr;

    return {
      storage_mode: "postgres",
      booking: {
        id: String(bRow.id),
        reference_code: String(bRow.reference_code),
        customer_id: String(customer.id),
        salon_id: String(salon.id),
        salon_name: String(salon.name),
        salon_area: String(salon.area),
        service_mode: bRow.service_mode,
        preferred_date: String(bRow.preferred_date).slice(0, 10),
        preferred_time: String(bRow.preferred_time),
        customer_count: Number(bRow.customer_count),
        district: String(bRow.district),
        municipality: String(bRow.municipality),
        ward_number: String(bRow.ward_number),
        area_tole: String(bRow.area_tole),
        complete_address: String(bRow.complete_address),
        nearby_landmark: bRow.nearby_landmark ? String(bRow.nearby_landmark) : null,
        alternative_phone: bRow.alternative_phone ? String(bRow.alternative_phone) : null,
        special_instructions: bRow.special_instructions ? String(bRow.special_instructions) : null,
        service_subtotal_npr: Number(bRow.service_subtotal_npr),
        travel_fee_npr: Number(bRow.travel_fee_npr),
        total_price_npr: Number(bRow.total_price_npr),
        payment_method: "cash_after_service",
        payment_status: "unpaid",
        status: "pending",
        is_demo: Boolean(bRow.is_demo),
        items: (insertedItems || []).map((it) => ({
          id: String(it.id),
          booking_id: String(bRow.id),
          salon_service_id: it.salon_service_id ? String(it.salon_service_id) : null,
          service_id: it.service_id ? String(it.service_id) : null,
          service_name: String(it.service_name),
          unit_price_npr: Number(it.unit_price_npr),
          duration_minutes: Number(it.duration_minutes),
          quantity: Number(it.quantity),
        })),
        created_at: String(bRow.created_at),
      },
    };
  }

  if (await canUsePostgres()) {
    const client = await getPool().connect();
    try {
      await client.query("BEGIN");

      // Load active salon
      const salonRes = await client.query(
        `SELECT * FROM salons WHERE id = $1 AND is_active = TRUE LIMIT 1`,
        [input.salon_id]
      );
      if (salonRes.rowCount === 0) {
        throw new Error("Selected salon is no longer available.");
      }
      const salon = salonRes.rows[0];
      if (input.service_mode === "home_service" && !salon.supports_home_service) {
        throw new Error("Home service is not available for the selected salon.");
      }
      if (input.service_mode === "salon_visit" && !salon.supports_salon_visit) {
        throw new Error("Salon visit is not available for the selected salon.");
      }

      // Load authoritative salon_services prices
      const ssRes = await client.query(
        `SELECT ss.id AS salon_service_id, ss.service_id, ss.price_npr, ss.duration_minutes, sv.name AS service_name
         FROM salon_services ss
         JOIN services sv ON sv.id = ss.service_id
         WHERE ss.salon_id = $1
           AND ss.is_active = TRUE
           AND sv.is_active = TRUE
           AND (ss.id = ANY($2::uuid[]) OR ss.service_id = ANY($2::uuid[]))`,
        [input.salon_id, uniqueServiceIds]
      );
      if (ssRes.rowCount === 0) {
        throw new Error("Please select at least one valid service offered by this salon.");
      }

      const unitSum = ssRes.rows.reduce(
        (acc, r) => acc + Number(r.price_npr),
        0
      );
      const serviceSubtotal = unitSum * input.customer_count;
      const travelFee =
        input.service_mode === "home_service"
          ? Number(settings.home_service_travel_fee_npr || 0)
          : 0;
      const totalPrice = serviceSubtotal + travelFee;

      // Prevent accidental exact duplicate submissions within last 60 seconds
      const dupCheck = await client.query(
        `SELECT b.id FROM bookings b
         JOIN customers c ON c.id = b.customer_id
         WHERE c.mobile_number = $1
           AND b.salon_id = $2
           AND b.preferred_date = $3
           AND b.preferred_time = $4
           AND b.total_price_npr = $5
           AND b.created_at > NOW() - INTERVAL '60 seconds'
         LIMIT 1`,
        [
          input.mobile_number,
          input.salon_id,
          input.preferred_date,
          input.preferred_time,
          totalPrice,
        ]
      );
      if (dupCheck.rowCount && dupCheck.rowCount > 0) {
        throw new Error(
          "A matching booking request was just submitted. Please wait a moment before submitting again."
        );
      }

      // Upsert customer by mobile number
      const custRes = await client.query(
        `INSERT INTO customers (
          full_name, mobile_number, email, district, municipality,
          ward_number, area_tole, complete_address, alternative_phone
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        ON CONFLICT (mobile_number) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          email = EXCLUDED.email,
          district = EXCLUDED.district,
          municipality = EXCLUDED.municipality,
          ward_number = EXCLUDED.ward_number,
          area_tole = EXCLUDED.area_tole,
          complete_address = EXCLUDED.complete_address,
          alternative_phone = EXCLUDED.alternative_phone,
          updated_at = NOW()
        RETURNING *`,
        [
          input.full_name,
          input.mobile_number,
          input.email,
          input.district,
          input.municipality,
          input.ward_number,
          input.area_tole,
          input.complete_address,
          input.alternative_phone || null,
        ]
      );
      const customer = custRes.rows[0];

      const refCode = generateReferenceCode();
      const bRes = await client.query(
        `INSERT INTO bookings (
          reference_code, customer_id, salon_id, service_mode,
          preferred_date, preferred_time, customer_count,
          district, municipality, ward_number, area_tole, complete_address,
          nearby_landmark, alternative_phone, special_instructions,
          service_subtotal_npr, travel_fee_npr, total_price_npr,
          payment_method, payment_status, status, is_demo, agreed_terms, agreed_privacy
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,
          'cash_after_service','unpaid','pending',$19,TRUE,TRUE
        ) RETURNING *`,
        [
          refCode,
          customer.id,
          salon.id,
          input.service_mode,
          input.preferred_date,
          input.preferred_time,
          input.customer_count,
          input.district,
          input.municipality,
          input.ward_number,
          input.area_tole,
          input.complete_address,
          input.nearby_landmark || null,
          input.alternative_phone || null,
          input.special_instructions || null,
          serviceSubtotal,
          travelFee,
          totalPrice,
          Boolean(settings.demo_mode),
        ]
      );
      const bRow = bRes.rows[0];

      const items: BookingItem[] = [];
      for (const r of ssRes.rows) {
        const iRes = await client.query(
          `INSERT INTO booking_items (
            booking_id, salon_service_id, service_id, service_name,
            unit_price_npr, duration_minutes, quantity
          ) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
          [
            bRow.id,
            r.salon_service_id,
            r.service_id,
            r.service_name,
            Number(r.price_npr),
            Number(r.duration_minutes),
            input.customer_count,
          ]
        );
        items.push({
          id: iRes.rows[0].id,
          booking_id: bRow.id,
          salon_service_id: r.salon_service_id,
          service_id: r.service_id,
          service_name: r.service_name,
          unit_price_npr: Number(r.price_npr),
          duration_minutes: Number(r.duration_minutes),
          quantity: input.customer_count,
        });
      }

      await client.query("COMMIT");

      return {
        storage_mode: "postgres",
        booking: {
          id: bRow.id,
          reference_code: bRow.reference_code,
          customer_id: customer.id,
          salon_id: salon.id,
          salon_name: salon.name,
          salon_area: salon.area,
          service_mode: bRow.service_mode,
          preferred_date: String(bRow.preferred_date).slice(0, 10),
          preferred_time: bRow.preferred_time,
          customer_count: Number(bRow.customer_count),
          district: bRow.district,
          municipality: bRow.municipality,
          ward_number: bRow.ward_number,
          area_tole: bRow.area_tole,
          complete_address: bRow.complete_address,
          nearby_landmark: bRow.nearby_landmark,
          alternative_phone: bRow.alternative_phone,
          special_instructions: bRow.special_instructions,
          service_subtotal_npr: Number(bRow.service_subtotal_npr),
          travel_fee_npr: Number(bRow.travel_fee_npr),
          total_price_npr: Number(bRow.total_price_npr),
          payment_method: "cash_after_service",
          payment_status: "unpaid",
          status: "pending",
          is_demo: Boolean(bRow.is_demo),
          items,
          created_at: String(bRow.created_at),
        },
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  // Local Demo JSON fallback (persistent server-side file)
  const db = readLocalDb();
  const salon = db.salons.find((s) => s.id === input.salon_id && s.is_active);
  if (!salon) throw new Error("Selected salon is no longer available.");
  if (input.service_mode === "home_service" && !salon.supports_home_service) {
    throw new Error("Home service is not available for the selected salon.");
  }

  const matchedServices = db.salon_services.filter(
    (ss) =>
      ss.salon_id === salon.id &&
      ss.is_active &&
      (uniqueServiceIds.includes(ss.id) || uniqueServiceIds.includes(ss.service_id))
  );
  if (matchedServices.length === 0) {
    throw new Error("Please select at least one valid service offered by this salon.");
  }

  const unitSum = matchedServices.reduce((acc, r) => acc + r.price_npr, 0);
  const serviceSubtotal = unitSum * input.customer_count;
  const travelFee =
    input.service_mode === "home_service"
      ? Number(db.settings.home_service_travel_fee_npr || 0)
      : 0;
  const totalPrice = serviceSubtotal + travelFee;

  const now = new Date().toISOString();
  let customer = db.customers.find((c) => c.mobile_number === input.mobile_number);
  if (customer) {
    customer.full_name = input.full_name;
    customer.email = input.email;
    customer.district = input.district;
    customer.municipality = input.municipality;
    customer.ward_number = input.ward_number;
    customer.area_tole = input.area_tole;
    customer.complete_address = input.complete_address;
    customer.alternative_phone = input.alternative_phone || null;
    customer.updated_at = now;
  } else {
    customer = {
      id: crypto.randomUUID(),
      full_name: input.full_name,
      mobile_number: input.mobile_number,
      email: input.email,
      district: input.district,
      municipality: input.municipality,
      ward_number: input.ward_number,
      area_tole: input.area_tole,
      complete_address: input.complete_address,
      alternative_phone: input.alternative_phone || null,
      created_at: now,
      updated_at: now,
    };
    db.customers.push(customer);
  }

  const bookingId = crypto.randomUUID();
  const refCode = generateReferenceCode();
  const items: BookingItem[] = matchedServices.map((ss) => {
    const sv = db.services.find((x) => x.id === ss.service_id);
    return {
      id: crypto.randomUUID(),
      booking_id: bookingId,
      salon_service_id: ss.id,
      service_id: ss.service_id,
      service_name: sv?.name ?? "Service",
      unit_price_npr: ss.price_npr,
      duration_minutes: ss.duration_minutes,
      quantity: input.customer_count,
    };
  });

  const booking: Booking = {
    id: bookingId,
    reference_code: refCode,
    customer_id: customer.id,
    customer_name: customer.full_name,
    customer_mobile: customer.mobile_number,
    customer_email: customer.email,
    salon_id: salon.id,
    salon_name: salon.name,
    salon_area: salon.area,
    service_mode: input.service_mode,
    preferred_date: input.preferred_date,
    preferred_time: input.preferred_time,
    customer_count: input.customer_count,
    district: input.district,
    municipality: input.municipality,
    ward_number: input.ward_number,
    area_tole: input.area_tole,
    complete_address: input.complete_address,
    nearby_landmark: input.nearby_landmark || null,
    alternative_phone: input.alternative_phone || null,
    special_instructions: input.special_instructions || null,
    service_subtotal_npr: serviceSubtotal,
    travel_fee_npr: travelFee,
    total_price_npr: totalPrice,
    payment_method: "cash_after_service",
    payment_status: "unpaid",
    status: "pending",
    is_demo: Boolean(db.settings.demo_mode),
    items,
    created_at: now,
    updated_at: now,
  };

  db.bookings.unshift(booking);
  db.booking_items.push(...items);
  writeLocalDb(db);

  return { booking, storage_mode: "local_demo" };
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}): Promise<void> {
  const settings = await getSettings();
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { error } = await sb.from("contact_messages").insert({
      name: input.name,
      email: input.email,
      phone: input.phone || null,
      message: input.message,
      is_demo: settings.demo_mode,
    });
    if (error) throw error;
    return;
  }
  if (await canUsePostgres()) {
    await query(
      `INSERT INTO contact_messages (name, email, phone, message, is_demo)
       VALUES ($1,$2,$3,$4,$5)`,
      [input.name, input.email, input.phone || null, input.message, settings.demo_mode]
    );
    return;
  }
  const db = readLocalDb();
  db.contact_messages.unshift({
    id: crypto.randomUUID(),
    name: input.name,
    email: input.email,
    phone: input.phone || "",
    message: input.message,
    is_demo: settings.demo_mode,
    created_at: new Date().toISOString(),
  });
  writeLocalDb(db);
}

export async function logActivity(
  adminEmail: string,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown> = {}
): Promise<void> {
  const sb = getSupabaseAdminClient();
  if (sb) {
    await sb.from("activity_logs").insert({
      admin_email: adminEmail,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
    });
    return;
  }
  if (await canUsePostgres()) {
    await query(
      `INSERT INTO activity_logs (admin_email, action, entity_type, entity_id, details)
       VALUES ($1,$2,$3,$4,$5::jsonb)`,
      [adminEmail, action, entityType, entityId, JSON.stringify(details)]
    );
  }
}

/* ---------- ADMIN QUERIES (Supabase HTTPS first for Vercel IPv4 compatibility) ---------- */

export async function listAdminBookings(filters?: {
  search?: string;
  status?: string;
  mode?: string;
}): Promise<Booking[]> {
  let bookings: Booking[] = [];

  const sb = getSupabaseAdminClient();
  if (sb) {
    try {
      const [{ data: bRows }, { data: cRows }, { data: sRows }, { data: iRows }] =
        await Promise.all([
          sb.from("bookings").select("*").order("created_at", { ascending: false }),
          sb.from("customers").select("id, full_name, mobile_number, email"),
          sb.from("salons").select("id, name, area"),
          sb.from("booking_items").select("*").order("created_at", { ascending: true }),
        ]);

      const cMap = new Map((cRows || []).map((c) => [String(c.id), c]));
      const sMap = new Map((sRows || []).map((s) => [String(s.id), s]));
      const byBooking = new Map<string, BookingItem[]>();
      for (const r of iRows || []) {
        const list = byBooking.get(String(r.booking_id)) || [];
        list.push({
          id: String(r.id),
          booking_id: String(r.booking_id),
          salon_service_id: r.salon_service_id ? String(r.salon_service_id) : null,
          service_id: r.service_id ? String(r.service_id) : null,
          service_name: String(r.service_name),
          unit_price_npr: Number(r.unit_price_npr),
          duration_minutes: Number(r.duration_minutes),
          quantity: Number(r.quantity),
        });
        byBooking.set(String(r.booking_id), list);
      }

      bookings = (bRows || []).map((r) => {
        const c = cMap.get(String(r.customer_id));
        const s = sMap.get(String(r.salon_id));
        return {
          id: String(r.id),
          reference_code: String(r.reference_code),
          customer_id: String(r.customer_id),
          customer_name: c ? String(c.full_name) : "",
          customer_mobile: c ? String(c.mobile_number) : "",
          customer_email: c ? String(c.email) : "",
          salon_id: String(r.salon_id),
          salon_name: s ? String(s.name) : "",
          salon_area: s ? String(s.area) : "",
          service_mode: r.service_mode,
          preferred_date: String(r.preferred_date).slice(0, 10),
          preferred_time: String(r.preferred_time),
          customer_count: Number(r.customer_count),
          district: String(r.district),
          municipality: String(r.municipality),
          ward_number: String(r.ward_number),
          area_tole: String(r.area_tole),
          complete_address: String(r.complete_address),
          nearby_landmark: r.nearby_landmark ? String(r.nearby_landmark) : null,
          alternative_phone: r.alternative_phone ? String(r.alternative_phone) : null,
          special_instructions: r.special_instructions ? String(r.special_instructions) : null,
          service_subtotal_npr: Number(r.service_subtotal_npr),
          travel_fee_npr: Number(r.travel_fee_npr),
          total_price_npr: Number(r.total_price_npr),
          payment_method: "cash_after_service",
          payment_status: r.payment_status as PaymentStatus,
          status: r.status as BookingStatus,
          admin_notes: r.admin_notes ? String(r.admin_notes) : null,
          is_demo: Boolean(r.is_demo),
          items: byBooking.get(String(r.id)) || [],
          created_at: String(r.created_at),
          updated_at: String(r.updated_at),
        };
      });
    } catch {
      bookings = [];
    }
  } else if (await canUsePostgres()) {
    const res = await query(`
      SELECT b.*,
        c.full_name AS customer_name, c.mobile_number AS customer_mobile, c.email AS customer_email,
        s.name AS salon_name, s.area AS salon_area
      FROM bookings b
      JOIN customers c ON c.id = b.customer_id
      JOIN salons s ON s.id = b.salon_id
      ORDER BY b.created_at DESC
    `);
    const itemsRes = await query(`SELECT * FROM booking_items ORDER BY created_at ASC`);
    const byBooking = new Map<string, BookingItem[]>();
    for (const r of itemsRes.rows) {
      const list = byBooking.get(r.booking_id) || [];
      list.push({
        id: r.id,
        booking_id: r.booking_id,
        salon_service_id: r.salon_service_id,
        service_id: r.service_id,
        service_name: r.service_name,
        unit_price_npr: Number(r.unit_price_npr),
        duration_minutes: Number(r.duration_minutes),
        quantity: Number(r.quantity),
      });
      byBooking.set(r.booking_id, list);
    }

    bookings = res.rows.map((r) => ({
      id: r.id,
      reference_code: r.reference_code,
      customer_id: r.customer_id,
      customer_name: r.customer_name,
      customer_mobile: r.customer_mobile,
      customer_email: r.customer_email,
      salon_id: r.salon_id,
      salon_name: r.salon_name,
      salon_area: r.salon_area,
      service_mode: r.service_mode,
      preferred_date: String(r.preferred_date).slice(0, 10),
      preferred_time: r.preferred_time,
      customer_count: Number(r.customer_count),
      district: r.district,
      municipality: r.municipality,
      ward_number: r.ward_number,
      area_tole: r.area_tole,
      complete_address: r.complete_address,
      nearby_landmark: r.nearby_landmark,
      alternative_phone: r.alternative_phone,
      special_instructions: r.special_instructions,
      service_subtotal_npr: Number(r.service_subtotal_npr),
      travel_fee_npr: Number(r.travel_fee_npr),
      total_price_npr: Number(r.total_price_npr),
      payment_method: "cash_after_service",
      payment_status: r.payment_status as PaymentStatus,
      status: r.status as BookingStatus,
      admin_notes: r.admin_notes,
      is_demo: Boolean(r.is_demo),
      items: byBooking.get(r.id) || [],
      created_at: String(r.created_at),
      updated_at: String(r.updated_at),
    }));
  }

  if (filters?.status && filters.status !== "all") {
    bookings = bookings.filter((b) => b.status === filters.status);
  }
  if (filters?.mode && filters.mode !== "all") {
    bookings = bookings.filter((b) => b.service_mode === filters.mode);
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    bookings = bookings.filter(
      (b) =>
        b.reference_code.toLowerCase().includes(q) ||
        (b.customer_name || "").toLowerCase().includes(q) ||
        (b.customer_mobile || "").includes(q) ||
        (b.salon_name || "").toLowerCase().includes(q)
    );
  }
  return bookings;
}

export async function updateAdminBooking(
  id: string,
  patch: {
    status?: BookingStatus;
    payment_status?: PaymentStatus;
    preferred_date?: string;
    preferred_time?: string;
    admin_notes?: string;
  },
  adminEmail: string
): Promise<Booking | null> {
  const cleanPatch = Object.fromEntries(
    Object.entries(patch).filter(([, v]) => v !== undefined)
  );
  if (Object.keys(cleanPatch).length === 0) return null;

  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb
      .from("bookings")
      .update({ ...cleanPatch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    await logActivity(adminEmail, "update_booking", "booking", id, cleanPatch);
    const all = await listAdminBookings();
    return all.find((b) => b.id === id) || null;
  }

  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (patch.status !== undefined) {
    fields.push(`status = $${idx++}`);
    values.push(patch.status);
  }
  if (patch.payment_status !== undefined) {
    fields.push(`payment_status = $${idx++}`);
    values.push(patch.payment_status);
  }
  if (patch.preferred_date !== undefined) {
    fields.push(`preferred_date = $${idx++}`);
    values.push(patch.preferred_date);
  }
  if (patch.preferred_time !== undefined) {
    fields.push(`preferred_time = $${idx++}`);
    values.push(patch.preferred_time);
  }
  if (patch.admin_notes !== undefined) {
    fields.push(`admin_notes = $${idx++}`);
    values.push(patch.admin_notes);
  }

  if (fields.length === 0) return null;

  fields.push(`updated_at = NOW()`);
  values.push(id);

  const res = await query(
    `UPDATE bookings SET ${fields.join(", ")} WHERE id = $${idx} RETURNING *`,
    values
  );
  if (res.rowCount === 0) return null;

  await logActivity(adminEmail, "update_booking", "booking", id, patch);

  const all = await listAdminBookings();
  return all.find((b) => b.id === id) || null;
}

export async function getOverviewMetrics(): Promise<OverviewMetrics> {
  const today = getKathmanduToday();
  const bookings = await listAdminBookings();
  let activeSalons = 0;
  let totalCustomers = 0;
  let mode: StorageMode = "postgres";

  const sb = getSupabaseAdminClient();
  if (sb) {
    const [sRes, cRes] = await Promise.all([
      sb.from("salons").select("id", { count: "exact", head: true }).eq("is_active", true),
      sb.from("customers").select("id", { count: "exact", head: true }),
    ]);
    activeSalons = sRes.count ?? 0;
    totalCustomers = cRes.count ?? 0;
  } else {
    mode = await getStorageMode();
    const salonsRes = await query(
      `SELECT COUNT(*)::int AS cnt FROM salons WHERE is_active = TRUE`
    );
    const customersRes = await query(`SELECT COUNT(*)::int AS cnt FROM customers`);
    activeSalons = Number(salonsRes.rows[0]?.cnt ?? 0);
    totalCustomers = Number(customersRes.rows[0]?.cnt ?? 0);
  }

  const pending = bookings.filter((b) => b.status === "pending").length;
  const confirmed = bookings.filter((b) => b.status === "confirmed").length;
  const completed = bookings.filter((b) => b.status === "completed");
  const cancelled = bookings.filter((b) => b.status === "cancelled").length;
  const todays = bookings.filter(
    (b) =>
      b.preferred_date === today &&
      (b.status === "pending" || b.status === "confirmed")
  ).length;
  const completedValue = completed.reduce((acc, b) => acc + b.total_price_npr, 0);

  const upcoming = bookings
    .filter(
      (b) =>
        b.preferred_date >= today &&
        (b.status === "pending" || b.status === "confirmed")
    )
    .sort((a, b) =>
      `${a.preferred_date} ${a.preferred_time}`.localeCompare(
        `${b.preferred_date} ${b.preferred_time}`
      )
    )
    .slice(0, 6);

  return {
    total_bookings: bookings.length,
    pending_bookings: pending,
    confirmed_bookings: confirmed,
    todays_appointments: todays,
    completed_bookings: completed.length,
    cancelled_bookings: cancelled,
    active_salons: activeSalons,
    total_customers: totalCustomers,
    completed_booking_value_npr: completedValue,
    recent_bookings: bookings.slice(0, 8),
    upcoming_appointments: upcoming,
    storage_mode: mode,
  };
}

export async function listAdminSalons(): Promise<Salon[]> {
  const sb = getSupabaseAdminClient();
  if (sb) {
    const [{ data: sRows }, { data: ssRows }] = await Promise.all([
      sb.from("salons").select("*").order("sort_order", { ascending: true }),
      sb.from("salon_services").select("salon_id, price_npr").eq("is_active", true),
    ]);
    return (sRows || []).map((r) => {
      const prices = (ssRows || [])
        .filter((ss) => ss.salon_id === r.id)
        .map((ss) => Number(ss.price_npr));
      return {
        id: String(r.id),
        slug: String(r.slug),
        name: String(r.name),
        area: String(r.area),
        address: String(r.address),
        description: String(r.description || ""),
        image_url: String(r.image_url || "/images/salon-clippers.jpg"),
        opening_hours: r.opening_hours ? String(r.opening_hours) : null,
        working_hours_verified: Boolean(r.working_hours_verified),
        source_url: r.source_url ? String(r.source_url) : null,
        is_demo: Boolean(r.is_demo),
        demo_note: r.demo_note ? String(r.demo_note) : null,
        supports_salon_visit: Boolean(r.supports_salon_visit),
        supports_home_service: Boolean(r.supports_home_service),
        is_active: Boolean(r.is_active),
        is_featured: Boolean(r.is_featured),
        sort_order: Number(r.sort_order ?? 0),
        starting_price_npr: prices.length ? Math.min(...prices) : null,
        services_count: prices.length,
        created_at: String(r.created_at),
      };
    });
  }

  const res = await query(`
    SELECT s.*,
      COUNT(ss.id) FILTER (WHERE ss.is_active = TRUE)::int AS services_count,
      MIN(ss.price_npr) FILTER (WHERE ss.is_active = TRUE) AS starting_price_npr
    FROM salons s
    LEFT JOIN salon_services ss ON ss.salon_id = s.id AND ss.is_active = TRUE
    GROUP BY s.id
    ORDER BY s.sort_order ASC, s.name ASC
  `);
  return res.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    area: r.area,
    address: r.address,
    description: r.description,
    image_url: r.image_url,
    opening_hours: r.opening_hours,
    working_hours_verified: Boolean(r.working_hours_verified),
    source_url: r.source_url,
    is_demo: Boolean(r.is_demo),
    demo_note: r.demo_note,
    supports_salon_visit: Boolean(r.supports_salon_visit),
    supports_home_service: Boolean(r.supports_home_service),
    is_active: Boolean(r.is_active),
    is_featured: Boolean(r.is_featured),
    sort_order: Number(r.sort_order ?? 0),
    starting_price_npr:
      r.starting_price_npr !== null && r.starting_price_npr !== undefined
        ? Number(r.starting_price_npr)
        : null,
    services_count: Number(r.services_count ?? 0),
    created_at: String(r.created_at),
  }));
}

export async function createAdminSalon(
  data: Omit<Salon, "id" | "slug" | "sort_order">,
  adminEmail: string
): Promise<Salon> {
  const baseSlug = slugify(data.name) || "salon";
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data: created, error } = await sb
      .from("salons")
      .insert({
        slug,
        name: data.name,
        area: data.area,
        address: data.address,
        description: data.description,
        image_url: data.image_url,
        opening_hours: data.opening_hours || null,
        working_hours_verified: data.working_hours_verified,
        source_url: data.source_url || null,
        is_demo: data.is_demo,
        demo_note: data.demo_note || null,
        supports_salon_visit: data.supports_salon_visit,
        supports_home_service: data.supports_home_service,
        is_active: data.is_active,
        is_featured: data.is_featured,
      })
      .select("*")
      .single();
    if (error) throw error;
    await logActivity(adminEmail, "create_salon", "salon", String(created.id), {
      name: data.name,
    });
    return created as Salon;
  }

  const res = await query(
    `INSERT INTO salons (
      slug, name, area, address, description, image_url, opening_hours,
      working_hours_verified, source_url, is_demo, demo_note,
      supports_salon_visit, supports_home_service, is_active, is_featured
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
    RETURNING *`,
    [
      slug,
      data.name,
      data.area,
      data.address,
      data.description,
      data.image_url,
      data.opening_hours || null,
      data.working_hours_verified,
      data.source_url || null,
      data.is_demo,
      data.demo_note || null,
      data.supports_salon_visit,
      data.supports_home_service,
      data.is_active,
      data.is_featured,
    ]
  );
  await logActivity(adminEmail, "create_salon", "salon", res.rows[0].id, {
    name: data.name,
  });
  return res.rows[0] as Salon;
}

export async function listAdminServices(): Promise<{
  services: Service[];
  salon_services: SalonService[];
}> {
  const sb = getSupabaseAdminClient();
  if (sb) {
    const [{ data: svRows }, { data: ssRows }, { data: sRows }] = await Promise.all([
      sb.from("services").select("*").order("sort_order", { ascending: true }),
      sb.from("salon_services").select("*"),
      sb.from("salons").select("id, name"),
    ]);
    const svMap = new Map((svRows || []).map((sv) => [String(sv.id), sv]));
    const sMap = new Map((sRows || []).map((s) => [String(s.id), s]));
    return {
      services: (svRows || []) as Service[],
      salon_services: (ssRows || []).map((r) => ({
        ...r,
        service_name: svMap.get(String(r.service_id))?.name ?? "",
        salon_name: sMap.get(String(r.salon_id))?.name ?? "",
        price_npr: Number(r.price_npr),
        duration_minutes: Number(r.duration_minutes),
      })) as SalonService[],
    };
  }

  const svRes = await query(`SELECT * FROM services ORDER BY sort_order ASC, name ASC`);
  const ssRes = await query(`
    SELECT ss.*, sv.name AS service_name, s.name AS salon_name
    FROM salon_services ss
    JOIN services sv ON sv.id = ss.service_id
    JOIN salons s ON s.id = ss.salon_id
    ORDER BY s.name ASC, sv.name ASC
  `);
  return {
    services: svRes.rows as Service[],
    salon_services: ssRes.rows.map((r) => ({
      ...r,
      price_npr: Number(r.price_npr),
      duration_minutes: Number(r.duration_minutes),
    })) as SalonService[],
  };
}

export async function listAdminCustomers(): Promise<
  Array<Customer & { bookings: Booking[] }>
> {
  const allBookings = await listAdminBookings();
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data: cRows } = await sb
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });
    return (cRows || []).map((r) => {
      const custBookings = allBookings.filter((b) => b.customer_id === String(r.id));
      const dates = custBookings.map((b) => b.preferred_date).sort();
      return {
        id: String(r.id),
        full_name: String(r.full_name),
        mobile_number: String(r.mobile_number),
        email: String(r.email),
        district: String(r.district),
        municipality: String(r.municipality),
        ward_number: String(r.ward_number),
        area_tole: String(r.area_tole),
        complete_address: String(r.complete_address),
        alternative_phone: r.alternative_phone ? String(r.alternative_phone) : null,
        booking_count: custBookings.length,
        last_booking_date: dates.length ? dates[dates.length - 1] : null,
        created_at: String(r.created_at),
        bookings: custBookings,
      };
    });
  }

  const cRes = await query(`
    SELECT c.*,
      COUNT(b.id)::int AS booking_count,
      MAX(b.preferred_date) AS last_booking_date
    FROM customers c
    LEFT JOIN bookings b ON b.customer_id = c.id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `);
  return cRes.rows.map((r) => ({
    id: r.id,
    full_name: r.full_name,
    mobile_number: r.mobile_number,
    email: r.email,
    district: r.district,
    municipality: r.municipality,
    ward_number: r.ward_number,
    area_tole: r.area_tole,
    complete_address: r.complete_address,
    alternative_phone: r.alternative_phone,
    booking_count: Number(r.booking_count ?? 0),
    last_booking_date: r.last_booking_date
      ? String(r.last_booking_date).slice(0, 10)
      : null,
    created_at: String(r.created_at),
    bookings: allBookings.filter((b) => b.customer_id === r.id),
  }));
}
