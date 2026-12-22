import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { listAdminServices, logActivity } from "@/lib/db";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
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
    const sb = getSupabaseAdminClient();

    // Assign or update a salon-specific service price
    if (body.kind === "salon_price") {
      const parsed = salonServicePriceSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid salon service pricing fields." },
          { status: 400 }
        );
      }
      const d = parsed.data;

      if (sb) {
        const { data, error } = await sb
          .from("salon_services")
          .upsert(
            {
              salon_id: d.salon_id,
              service_id: d.service_id,
              price_npr: d.price_npr,
              duration_minutes: d.duration_minutes,
              is_price_verified: d.is_price_verified,
              is_sample: d.is_sample,
              is_active: d.is_active,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "salon_id,service_id" }
          )
          .select("*")
          .single();
        if (error) throw error;
        await logActivity(
          session.email,
          "upsert_salon_service_price",
          "salon_service",
          String(data.id),
          d
        );
        return NextResponse.json({ salon_service: data }, { status: 201 });
      }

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

    // Create global service
    const parsed = serviceUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid service fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const slug = `${slugify(d.name) || "service"}-${Math.random().toString(36).slice(2, 5)}`;

    if (sb) {
      const { data, error } = await sb
        .from("services")
        .insert({
          slug,
          name: d.name,
          category: d.category,
          description: d.description,
          image_url: d.image_url,
          default_duration_minutes: d.default_duration_minutes,
          is_popular: d.is_popular,
          is_active: d.is_active,
        })
        .select("*")
        .single();
      if (error) throw error;
      await logActivity(session.email, "create_service", "service", String(data.id), {
        name: d.name,
      });
      return NextResponse.json({ service: data }, { status: 201 });
    }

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
