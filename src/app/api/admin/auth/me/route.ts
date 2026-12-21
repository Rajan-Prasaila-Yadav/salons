import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ admin: session });
}
