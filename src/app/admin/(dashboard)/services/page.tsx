import { listAdminSalons, listAdminServices } from "@/lib/db";
import { ServicesAdminClient } from "@/components/admin/services-admin-client";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const [{ services, salon_services }, salons] = await Promise.all([
    listAdminServices(),
    listAdminSalons(),
  ]);
  return (
    <ServicesAdminClient
      initialServices={services}
      initialSalonServices={salon_services}
      salons={salons}
    />
  );
}
