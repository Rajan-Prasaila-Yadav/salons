"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Store,
  Scissors,
  Users,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { BrandLogoMark } from "@/components/layout/brand-logo";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/admin/salons", label: "Salons", icon: Store },
  { href: "/admin/services", label: "Services", icon: Scissors },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/visitors", label: "Visitors", icon: Activity },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 border-b border-[#E4E9E6] px-4">
        <BrandLogoMark className="h-5" />
        <div>
          <p className="text-xs font-extrabold uppercase tracking-tight text-[#14213D] leading-tight">
            CON<span className="text-[#F77F00]">-</span>NECT
          </p>
          <p className="text-[10px] font-medium text-[#64736B]">Admin</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-2.5">
        {LINKS.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-[#173D32] text-white"
                  : "text-[#64736B] hover:bg-[#FAF9F6] hover:text-[#17231E]"
              )}
            >
              <link.icon className="h-4 w-4 shrink-0" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#E4E9E6] p-3">
        <p className="truncate text-xs font-semibold text-[#17231E]">
          {adminName}
        </p>
        <p className="truncate text-[11px] text-[#64736B]">{adminEmail}</p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E4E9E6] bg-white px-3 py-2 text-xs font-semibold text-[#17231E] hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E4E9E6] bg-white px-4 lg:hidden">
        <span className="text-sm font-bold text-[#173D32]">
          con-nect · Admin
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E9E6]"
          aria-label="Toggle admin menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-56 bg-white border-r border-[#E4E9E6] shadow-xl">
            {navContent}
          </div>
          <div
            className="flex-1 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-52 shrink-0 border-r border-[#E4E9E6] bg-white lg:block lg:sticky lg:top-0 lg:h-screen">
        {navContent}
      </aside>
    </>
  );
}
