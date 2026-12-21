import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { listAdminServices, logActivity } from "@/lib/db";
import { query } from "@/lib/db/pg";
import {
  salonServicePriceSchema,
  serviceUpsertSchema,
} from "@/lib/validation";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const data = await listAdminServices();
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/admin/services error:", err);
    return NextResponse.json(
      { error: "Unable to load services." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();

    // Support both creating a global service AND assigning/updating a salon-specific price
    if (body.kind === "salon_price") {
      const parsed = salonServicePriceSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid salon service pricing fields." },
          { status: 400 }
        );
      }
      const d = parsed.data;
      const res = await query(
        `INSERT INTO salon_services (
          salon_id, service_id, price_npr, duration_minutes,
          is_price_verified, is_sample, is_active, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
        ON CONFLICT (salon_id, service_id) DO UPDATE SET
          price_npr = EXCLUDED.price_npr,
          duration_minutes = EXCLUDED.duration_minutes,
          is_price_verified = EXCLUDED.is_price_verified,
          is_sample = EXCLUDED.is_sample,
          is_active = EXCLUDED.is_active,
          updated_at = NOW()
        RETURNING *`,
        [
          d.salon_id,
          d.service_id,
          d.price_npr,
          d.duration_minutes,
          d.is_price_verified,
          d.is_sample,
          d.is_active,
        ]
      );
      await logActivity(
        session.email,
        "upsert_salon_service_price",
        "salon_service",
        res.rows[0].id,
        d
      );
      return NextResponse.json({ salon_service: res.rows[0] }, { status: 201 });
    }

    const parsed = serviceUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid service fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const slug = `${slugify(d.name) || "service"}-${Math.random().toString(36).slice(2, 5)}`;
    const res = await query(
      `INSERT INTO services (
        slug, name, category, description, image_url,
        default_duration_minutes, is_popular, is_active
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        slug,
        d.name,
        d.category,
        d.description,
        d.image_url,
        d.default_duration_minutes,
        d.is_popular,
        d.is_active,
      ]
    );
    await logActivity(session.email, "create_service", "service", res.rows[0].id, {
      name: d.name,
    });
    return NextResponse.json({ service: res.rows[0] }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/services error:", err);
    return NextResponse.json(
      { error: "Unable to save service." },
      { status: 500 }
    );
  }
}
