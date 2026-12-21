import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { listAdminCustomers } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const customers = await listAdminCustomers();
    return NextResponse.json({ customers });
  } catch (err) {
    console.error("GET /api/admin/customers error:", err);
    return NextResponse.json(
      { error: "Unable to load customers." },
      { status: 500 }
    );
  }
}
