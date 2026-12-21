import { NextResponse } from "next/server";
import { parseVisitorRequest } from "@/lib/device";
import { isPostgresConfigured, query } from "@/lib/db/pg";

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

    await query(
      `INSERT INTO visitor_logs (
        path, ip_address, device_type, device_name, browser, os, user_agent, city, country, referrer
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        path,
        info.ip_address,
        info.device_type,
        info.device_name,
        info.browser,
        info.os,
        info.user_agent,
        info.city,
        info.country,
        referrer,
      ]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/public/visit error:", err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
