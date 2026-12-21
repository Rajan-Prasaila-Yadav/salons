import { getSettings } from "@/lib/db";
import { SettingsAdminClient } from "@/components/admin/settings-admin-client";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  return <SettingsAdminClient initialSettings={settings} />;
}
