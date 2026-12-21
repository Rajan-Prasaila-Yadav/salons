import { NextResponse } from "next/server";
import { getSettings, getStorageMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [settings, storage_mode] = await Promise.all([
      getSettings(),
      getStorageMode(),
    ]);
    return NextResponse.json({ settings, storage_mode });
  } catch (err) {
    console.error("GET /api/public/settings error:", err);
    return NextResponse.json(
      { error: "Unable to load settings." },
      { status: 500 }
    );
  }
}
