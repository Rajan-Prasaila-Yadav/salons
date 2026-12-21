import { NextResponse } from "next/server";
import { parseVisitorRequest } from "@/lib/device";
import { isPostgresConfigured, query } from "@/lib/db/pg";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (!isPostgresConfigured()) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const body = await request.json().catch(() => ({}));
    const rawPath = typeof body.path === "string" ? body.path : "/";
    const path = rawPath.startsWith("/") ? rawPath.slice(0, 200) : "/";
    const referrer =
      typeof body.referrer === "string" && body.referrer.trim()
        ? body.referrer.trim().slice(0, 300)
        : null;

    // Skip recording admin routes or obvious bots
    const ua = request.headers.get("user-agent") || "";
    if (
      path.startsWith("/admin") ||
      /bot|crawler|spider|headlesschrome|lighthouse/i.test(ua)
    ) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const info = parseVisitorRequest(request.headers);

    const row = {
      path,
      ip_address: info.ip_address,
      device_type: info.device_type,
      device_name: info.device_name,
      browser: info.browser,
      os: info.os,
      user_agent: info.user_agent,
      city: info.city,
      country: info.country,
      referrer,
    };

    // Try Supabase HTTPS first (reliable on Vercel IPv4 serverless)
    const sb = getSupabaseAdminClient();
    if (sb) {
      const { error } = await sb.from("visitor_logs").insert(row);
      if (!error) return NextResponse.json({ ok: true });
    }

    if (isPostgresConfigured()) {
      await query(
        `INSERT INTO visitor_logs (
          path, ip_address, device_type, device_name, browser, os, user_agent, city, country, referrer
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          row.path,
          row.ip_address,
          row.device_type,
          row.device_name,
          row.browser,
          row.os,
          row.user_agent,
          row.city,
          row.country,
          row.referrer,
        ]
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/public/visit error:", err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
