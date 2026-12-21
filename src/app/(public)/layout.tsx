import { getSettings } from "@/lib/db";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <SiteHeader siteName={settings.site_name} />
      <main className="flex-1 min-w-0">{children}</main>
      <SiteFooter settings={settings} />
    </div>
  );
}
