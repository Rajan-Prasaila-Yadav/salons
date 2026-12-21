import { Monitor, Smartphone, Tablet, Globe } from "lucide-react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { query } from "@/lib/db/pg";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { APP_TIMEZONE } from "@/lib/constants";

export const dynamic = "force-dynamic";

interface VisitorRow {
  id: string;
  path: string;
  ip_address: string;
  device_type: "Mobile" | "Tablet" | "Desktop";
  device_name: string;
  browser: string;
  os: string;
  city: string | null;
  country: string | null;
  referrer: string | null;
  created_at: string;
}

function formatKathmanduTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: APP_TIMEZONE,
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

async function loadVisitors(): Promise<VisitorRow[]> {
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb
      .from("visitor_logs")
      .select("id, path, ip_address, device_type, device_name, browser, os, city, country, referrer, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (!error && data) return data as VisitorRow[];
  }
  try {
    const res = await query<VisitorRow>(
      `SELECT id, path, ip_address, device_type, device_name, browser, os, city, country, referrer, created_at
       FROM visitor_logs
       ORDER BY created_at DESC
       LIMIT 200`
    );
    return res.rows;
  } catch {
    return [];
  }
}

export default async function AdminVisitorsPage() {
  const logs = await loadVisitors();

  const stats = {
    total_visits: logs.length,
    unique_ips: new Set(logs.map((l) => l.ip_address)).size,
    mobile_visits: logs.filter((l) => l.device_type === "Mobile").length,
    tablet_visits: logs.filter((l) => l.device_type === "Tablet").length,
    desktop_visits: logs.filter((l) => l.device_type === "Desktop").length,
  };

  const kpis = [
    { label: "Total Visits", value: stats.total_visits, icon: Globe },
    { label: "Unique IP Addresses", value: stats.unique_ips, icon: Globe },
    { label: "Mobile Phone", value: stats.mobile_visits, icon: Smartphone },
    { label: "Tablet", value: stats.tablet_visits, icon: Tablet },
    { label: "PC / Laptop", value: stats.desktop_visits, icon: Monitor },
  ];

  const badgeStyle: Record<string, string> = {
    Mobile: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Tablet: "bg-amber-50 text-amber-800 border-amber-200",
    Desktop: "bg-[#173D32]/10 text-[#173D32] border-[#173D32]/20",
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#17231E]">
          Visitors & Devices
        </h1>
        <p className="mt-1 text-sm text-[#64736B]">
          Real visitor IP addresses, device types, browsers, and operating systems detected on incoming requests (private to Super Admin).
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4">
            <div className="flex items-center justify-between text-[#64736B]">
              <p className="text-xs font-medium">{k.label}</p>
              <k.icon className="h-4 w-4 text-[#246B53]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#17231E]">{k.value}</p>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card className="overflow-x-auto">
        {logs.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#64736B]">
            No visits recorded yet. Visits appear automatically when someone opens the website.
          </p>
        ) : (
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-[#E4E9E6] bg-[#FAF9F6] text-xs text-[#64736B]">
              <tr>
                <th className="px-4 py-3 font-medium">Time (NPT)</th>
                <th className="px-4 py-3 font-medium">IP Address</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Device</th>
                <th className="px-4 py-3 font-medium">Browser & OS</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9E6]">
              {logs.map((row) => (
                <tr key={row.id} className="hover:bg-[#FAF9F6]/60">
                  <td className="px-4 py-3 text-xs text-[#64736B] whitespace-nowrap">
                    {formatKathmanduTimestamp(row.created_at)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#173D32]">
                    {row.ip_address}
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={badgeStyle[row.device_type] || "bg-slate-100"}>
                      {row.device_type}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#17231E]">
                    {row.device_name}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#64736B]">
                    {row.browser} · {row.os}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#64736B]">
                    {row.city || row.country
                      ? [row.city, row.country].filter(Boolean).join(", ")
                      : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#64736B]">
                    {row.path}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
