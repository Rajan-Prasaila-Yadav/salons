import { NextResponse } from "next/server";
import { getPublicSalonBySlug } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const salon = await getPublicSalonBySlug(slug);
    if (!salon) {
      return NextResponse.json({ error: "Salon not found." }, { status: 404 });
    }
    return NextResponse.json({ salon });
  } catch (err) {
    console.error("GET /api/public/salons/[slug] error:", err);
    return NextResponse.json(
      { error: "Unable to load salon details." },
      { status: 500 }
    );
  }
}
