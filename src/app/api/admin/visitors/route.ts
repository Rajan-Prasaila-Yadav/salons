import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { query } from "@/lib/db/pg";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const sb = getSupabaseAdminClient();
    if (sb) {
      const { data, error } = await sb
        .from("visitor_logs")
        .select("id, path, ip_address, device_type, device_name, browser, os, city, country, referrer, created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (!error && data) {
        return NextResponse.json({
          logs: data,
          stats: {
            total_visits: data.length,
            unique_ips: new Set(data.map((d) => d.ip_address)).size,
            mobile_visits: data.filter((d) => d.device_type === "Mobile").length,
            tablet_visits: data.filter((d) => d.device_type === "Tablet").length,
            desktop_visits: data.filter((d) => d.device_type === "Desktop").length,
          },
        });
      }
    }

    const [logsRes, statsRes] = await Promise.all([
      query(
        `SELECT id, path, ip_address, device_type, device_name, browser, os, city, country, referrer, created_at
         FROM visitor_logs
         ORDER BY created_at DESC
         LIMIT 200`
      ),
      query(
        `SELECT
          COUNT(*)::int AS total_visits,
          COUNT(DISTINCT ip_address)::int AS unique_ips,
          COUNT(*) FILTER (WHERE device_type = 'Mobile')::int AS mobile_visits,
          COUNT(*) FILTER (WHERE device_type = 'Tablet')::int AS tablet_visits,
          COUNT(*) FILTER (WHERE device_type = 'Desktop')::int AS desktop_visits
         FROM visitor_logs`
      ),
    ]);

    return NextResponse.json({
      logs: logsRes.rows,
      stats: statsRes.rows[0] || {
        total_visits: 0,
        unique_ips: 0,
        mobile_visits: 0,
        tablet_visits: 0,
        desktop_visits: 0,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/visitors error:", err);
    return NextResponse.json(
      { error: "Unable to load visitor logs." },
      { status: 500 }
    );
  }
}
