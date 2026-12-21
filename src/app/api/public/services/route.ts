import { NextRequest, NextResponse } from "next/server";
import { listPublicServices } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const popularOnly =
      request.nextUrl.searchParams.get("popular") === "true";
    const services = await listPublicServices(popularOnly);
    return NextResponse.json({ services });
  } catch (err) {
    console.error("GET /api/public/services error:", err);
    return NextResponse.json(
      { error: "Unable to load services right now." },
      { status: 500 }
    );
  }
}
