import { NextResponse } from "next/server";
import { createContactMessage } from "@/lib/db";
import { contactSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your message fields.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    await createContactMessage(parsed.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/public/contact error:", err);
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
