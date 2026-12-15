"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  ToggleRight,
  LogOut,
  Menu,
  X,
  ExternalLink,
  CalendarDays,
  Clock,
  ChevronRight,
  ShieldCheck,
  Briefcase,
} from "lucide-react";
import {
  AptikaBrandMark,
  TriColorBar,
  UserProfileTrigger,
} from "@/components/atomic";
import { LogoutConfirmModal } from "@/components/auth/LogoutConfirmModal";
import { NavbarNotificationBell } from "@/components/dashboard/NavbarNotificationBell";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";

interface AdminNavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  superAdminOnly: boolean;
}

const ADMIN_NAV_GROUPS: { group: string; items: AdminNavItem[] }[] = [
  {
    group: "Menu Utama",
    items: [
      {
        href: "/admin/dashboard",
        label: "Dashboard & Audit Log",
        icon: LayoutDashboard,
        superAdminOnly: false,
      },
      {
        href: "/admin/users",
        label: "Manajemen Pengguna",
        icon: Users,
        superAdminOnly: false,
      },
    ],
  },
  {
    group: "Konfigurasi",
    items: [
      {
        href: "/admin/service-matrix",
        label: "Matriks Layanan",
        icon: ToggleRight,
        superAdminOnly: true,
      },
    ],
  },
];

const ROUTE_BREADCRUMBS: Record<string, string> = {
  "/admin/users": "Manajemen Pengguna",
  "/admin/service-matrix": "Matriks Layanan",
  "/admin/bidang-services": "Layanan Bidang",
};

function formatClockParts(now: Date) {
  const dateStr = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return { dateStr, timeStr: `${hh}:${mm} WIB` };
}

function AdminLiveClock() {
  const [clock, setClock] = useState<{
    dateStr: string;
    timeStr: string;
  } | null>(null);

  useEffect(() => {
    const tick = () => setClock(formatClockParts(new Date()));
    tick();
    const timer = window.setInterval(tick, 15000);
    return () => window.clearInterval(timer);
  }, []);

  if (!clock) {
    return (
      <span className="inline-flex items-center gap-2 text-xs font-medium text-[#CBD5E1]">
        <CalendarDays size={14} aria-hidden="true" className="text-[#93C5FD]" />
        <span>Memuat waktu...</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 min-w-0 text-xs sm:text-[13px]">
      <span className="inline-flex items-center gap-1.5 font-medium text-[#E2E8F0] truncate">
        <CalendarDays
          size={14}
          aria-hidden="true"
          className="text-[#93C5FD] shrink-0"
        />
        <span className="truncate">{clock.dateStr}</span>
      </span>
      <span aria-hidden="true" className="hidden sm:inline text-white/30">
        |
      </span>
      <span className="hidden sm:inline-flex items-center gap-1.5 font-bold text-white tabular-nums shrink-0">
        <Clock
          size={13}
          aria-hidden="true"
          className="text-[#FACC15] shrink-0"
        />
        <span>{clock.timeStr}</span>
      </span>
    </span>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() || "/admin/dashboard";
  const {
    mounted,
    isSuperAdmin,
    fullName,
    roleLabel,
    avatarUrl,
    performLogout,
  } = useSessionIdentity({ autoFetch: true });

  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    let storedRole: string | undefined;
    try {
      const parsed = JSON.parse(localStorage.getItem("user") || "{}") as {
        role?: string;
      };
      storedRole = parsed?.role;
    } catch {
      storedRole = undefined;
    }
    if (!token || storedRole !== "admin") {
      router.replace(storedRole === "magang" ? "/portal-magang" : "/");
    }
  }, [router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleConfirmLogout = useCallback(async () => {
    setLoggingOut(true);
    await performLogout();
    setLoggingOut(false);
    setLogoutModalOpen(false);
  }, [performLogout]);

  if (!mounted) return null;

  const matchedBreadcrumb = Object.entries(ROUTE_BREADCRUMBS).find(([prefix]) =>
    pathname.startsWith(prefix)
  )?.[1];

  const isFormRfcDetail = pathname.startsWith("/admin/form-perubahan-it/");

  return (
    <div className="min-h-dvh w-full flex flex-col bg-[#0E2454] text-[#0F172A]">
      <TriColorBar className="sticky top-0 z-50 print:hidden" />

      <div className="flex-1 min-h-0 w-full flex bg-[#0E2454]">
        {/* Mobile Backdrop */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden print:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Sidebar Admin (Framed Biru Tua Jabar #0E2454) */}
        <aside
          aria-label="Navigasi Panel Administrator"
          className={`fixed inset-y-0 left-0 z-50 w-[256px] bg-[#0E2454] text-white flex flex-col transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-[3px] lg:h-[calc(100dvh-3px)] lg:translate-x-0 shrink-0 print:hidden ${
            mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
          }`}
        >
          <TriColorBar className="lg:hidden" />

          {/* Brand Header */}
          <div className="px-5 h-14 flex items-center justify-between gap-2 shrink-0">
            <Link
              href="/admin/dashboard"
              onClick={() => setMobileOpen(false)}
              className="min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-xl"
            >
              <AptikaBrandMark variant="sidebar" />
            </Link>

            {mobileOpen && (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu navigasi"
                className="lg:hidden w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Role Context Chip */}
          <div className="px-3.5 pt-3 pb-1 shrink-0">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/8 border border-white/12">
              <ShieldCheck
                size={15}
                aria-hidden="true"
                className="text-[#FACC15] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.11em] text-[#93C5FD] leading-none">
                  Panel Admin
                </p>
                <p className="text-xs font-bold text-white truncate mt-1">
                  {isSuperAdmin ? "Super Admin" : "Admin Bidang"}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain sidebar-scroll px-3.5 py-4 space-y-5">
            {ADMIN_NAV_GROUPS.map((group) => {
              const visibleItems = group.items.filter(
                (item) => !item.superAdminOnly || isSuperAdmin
              );
              if (visibleItems.length === 0) return null;

              return (
                <div key={group.group}>
                  <p className="px-3.5 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#93C5FD]">
                    {group.group}
                  </p>
                  <ul className="space-y-1">
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname.startsWith(item.href);

                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            onClick={() => setMobileOpen(false)}
                            className={`w-full min-h-[44px] px-3.5 rounded-xl text-[13px] flex items-center gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                              isActive
                                ? "bg-white text-[#0E2454] font-bold shadow-sm"
                                : "text-[#E2E8F0] hover:bg-white/10 hover:text-white font-medium"
                            }`}
                          >
                            <Icon
                              size={17}
                              aria-hidden="true"
                              className={`shrink-0 transition-colors duration-150 ${
                                isActive ? "text-[#1B3B82]" : "text-[#93C5FD]"
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>

          {/* Bottom Actions: Switch to Staff Workspace + Logout */}
          <div className="p-3.5 border-t border-white/10 shrink-0 space-y-1.5">
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="group w-full min-h-[42px] px-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-[#E2E8F0] hover:text-white text-[13px] font-semibold flex items-center gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
            >
              <span className="w-8 h-8 rounded-lg bg-[#FACC15]/15 text-[#FACC15] flex items-center justify-center shrink-0">
                <Briefcase size={15} aria-hidden="true" />
              </span>
              <span className="truncate flex-1">Layanan Bidang</span>
              <ExternalLink
                size={13}
                aria-hidden="true"
                className="text-[#93C5FD] group-hover:text-white shrink-0"
              />
            </Link>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setLogoutModalOpen(true);
              }}
              className="group w-full min-h-[42px] px-2.5 rounded-xl hover:bg-white/10 active:scale-[0.99] text-[#E2E8F0] hover:text-white text-[13px] font-medium flex items-center gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <span className="w-8 h-8 rounded-lg bg-red-500/15 text-red-400 group-hover:bg-red-500 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <LogOut size={15} aria-hidden="true" />
              </span>
              <span>Keluar</span>
            </button>
          </div>
        </aside>

        {/* Right Main Column */}
        <div className="flex-1 min-w-0 flex flex-col bg-[#0E2454]">
          {/* Sticky TopBar matching DashboardTopBar */}
          <header className="sticky top-[3px] z-30 bg-[#0E2454] text-white print:hidden">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 h-14 flex items-center justify-between gap-4">
              {/* Left: Mobile Menu Trigger + Live Clock or Nested Breadcrumb */}
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Buka menu navigasi"
                  className="lg:hidden w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                >
                  <Menu size={18} aria-hidden="true" />
                </button>

                <nav
                  aria-label="Lokasi dan waktu"
                  className="flex items-center gap-2 min-w-0 text-xs sm:text-[13px]"
                >
                  {matchedBreadcrumb || isFormRfcDetail ? (
                    <>
                      <Link
                        href="/admin/dashboard"
                        className="font-semibold text-[#93C5FD] hover:text-white transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded"
                      >
                        Panel Admin
                      </Link>
                      <ChevronRight
                        size={14}
                        aria-hidden="true"
                        className="text-white/40 shrink-0"
                      />
                      <span className="font-bold text-white truncate">
                        {matchedBreadcrumb || "Detail Perubahan TI"}
                      </span>
                    </>
                  ) : (
                    <AdminLiveClock />
                  )}
                </nav>
              </div>

              {/* Right: Notification Bell + Profile Pill */}
              <div className="flex items-center gap-2 shrink-0">
                <NavbarNotificationBell />
                <UserProfileTrigger
                  fullName={fullName}
                  roleLabel={roleLabel}
                  avatarUrl={avatarUrl}
                  tone="dark"
                  onClick={() => router.push("/profile")}
                />
              </div>
            </div>

            {/* Inverted concave corner fillet matching DashboardTopBar */}
            <span
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute -bottom-6 left-0 w-6 h-6 bg-[#0E2454]"
              style={{
                maskImage:
                  "radial-gradient(circle 24px at 100% 100%, transparent 23.5px, black 24px)",
                WebkitMaskImage:
                  "radial-gradient(circle 24px at 100% 100%, transparent 23.5px, black 24px)",
              }}
            />
          </header>

          {/* Curved Workspace Canvas */}
          <div className="flex-1 min-w-0 bg-[#EEF2F7] text-[#0F172A] lg:rounded-tl-[24px] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
            <main className="px-4 sm:px-6 lg:px-7 py-6 max-w-[1360px] w-full mx-auto">
              {children}
            </main>
          </div>
        </div>
      </div>

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        loading={loggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
