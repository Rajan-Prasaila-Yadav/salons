import { NextRequest, NextResponse } from "next/server";
import { listPublicSalons } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const salons = await listPublicSalons({
      search: sp.get("search") || undefined,
      area: sp.get("area") || undefined,
      mode: sp.get("mode") || undefined,
      sort: sp.get("sort") || undefined,
      featuredOnly: sp.get("featured") === "true",
    });
    return NextResponse.json({ salons });
  } catch (err) {
    console.error("GET /api/public/salons error:", err);
    return NextResponse.json(
      { error: "Unable to load salons right now." },
      { status: 500 }
    );
  }
}
