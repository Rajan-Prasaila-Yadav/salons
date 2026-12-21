import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getOverviewMetrics } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const metrics = await getOverviewMetrics();
    return NextResponse.json(metrics);
  } catch (err) {
    console.error("GET /api/admin/overview error:", err);
    return NextResponse.json(
      { error: "Unable to load overview metrics." },
      { status: 500 }
    );
  }
}
