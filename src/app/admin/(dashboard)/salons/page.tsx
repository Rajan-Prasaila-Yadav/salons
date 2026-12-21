import { listAdminSalons } from "@/lib/db";
import { SalonsAdminClient } from "@/components/admin/salons-admin-client";

export const dynamic = "force-dynamic";

export default async function AdminSalonsPage() {
  const salons = await listAdminSalons();
  return <SalonsAdminClient initialSalons={salons} />;
}
