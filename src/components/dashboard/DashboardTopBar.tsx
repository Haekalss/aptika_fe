"use client";

import React, { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ChevronRight, Clock, Menu, RefreshCw } from "lucide-react";
import { UserProfileTrigger } from "@/components/atomic";
import type { SelectOption } from "@/components/ui/CustomSelect";
import {
  isChildNavItemActive,
  resolveFocusedModule,
  type ModuleChildMenuItem,
} from "./moduleNavConfig";
import { NavbarNotificationBell } from "./NavbarNotificationBell";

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

function LiveDateTimeLabel() {
  const [clock, setClock] = useState<{ dateStr: string; timeStr: string } | null>(
    null
  );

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

function TopBarBreadcrumb() {
  const pathname = usePathname() || "/dashboard";
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentTab = searchParams.get("tab");

  const focusedModule = resolveFocusedModule(pathname);
  const matchedChild = focusedModule?.children.find(
    (entry): entry is ModuleChildMenuItem =>
      entry.kind !== "group" &&
      isChildNavItemActive(entry, pathname, currentTab)
  );
  const parentRootPath = focusedModule?.basePaths[0] || "/dashboard";
  const isNestedChild =
    Boolean(focusedModule && matchedChild) &&
    matchedChild?.path !== parentRootPath &&
    !matchedChild?.exact &&
    !matchedChild?.defaultTab;

  return (
    <nav
      aria-label="Lokasi dan waktu"
      className="flex items-center gap-2 min-w-0 text-xs sm:text-[13px]"
    >
      {isNestedChild && focusedModule && matchedChild ? (
        <>
          <button
            type="button"
            onClick={() => router.push(parentRootPath)}
            className="font-semibold text-[#93C5FD] hover:text-white transition-colors truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded"
          >
            {focusedModule.title}
          </button>
          <ChevronRight
            size={14}
            aria-hidden="true"
            className="text-white/40 shrink-0"
          />
          <span className="font-bold text-white truncate">
            {matchedChild.label}
          </span>
        </>
      ) : pathname === "/profile" ? (
        <>
          <span className="font-semibold text-[#93C5FD]">Akun</span>
          <ChevronRight
            size={14}
            aria-hidden="true"
            className="text-white/40 shrink-0"
          />
          <span className="font-bold text-white truncate">Profil Saya</span>
        </>
      ) : pathname.startsWith("/admin/") ? (
        <>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="font-semibold text-[#93C5FD] hover:text-white transition-colors truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded"
          >
            Administrasi
          </button>
          <ChevronRight
            size={14}
            aria-hidden="true"
            className="text-white/40 shrink-0"
          />
          <span className="font-bold text-white truncate">
            {pathname.startsWith("/admin/users")
              ? "Manajemen Pengguna"
              : pathname.startsWith("/admin/service-matrix")
              ? "Matriks Layanan"
              : pathname.startsWith("/admin/bidang-services")
              ? "Layanan Bidang"
              : "Detail Perubahan TI"}
          </span>
        </>
      ) : (
        <LiveDateTimeLabel />
      )}
    </nav>
  );
}

export interface DashboardTopBarProps {
  title?: string;
  subtitle?: string;
  metaText?: string;
  fullName: string;
  roleLabel: string;
  unitName: string;
  avatarUrl?: string;
  isAdmin: boolean;
  isSuperAdmin?: boolean;
  showSearch?: boolean;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  selectedBidangId?: string;
  bidangOptions?: SelectOption[];
  matrixLoading?: boolean;
  onBidangChange?: (val: string) => void;
  showRefresh?: boolean;
  feedLoading?: boolean;
  onRefresh?: () => void;
  onOpenMobileRail: () => void;
  onOpenProfile: () => void;
}

export function DashboardTopBar({
  fullName,
  roleLabel,
  avatarUrl,
  showRefresh = true,
  feedLoading = false,
  onRefresh,
  onOpenMobileRail,
  onOpenProfile,
}: DashboardTopBarProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-[3px] z-30 bg-[#0E2454] text-white print:hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 h-14 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu Trigger + Live WIB Clock (switches to breadcrumb on nested pages) */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileRail}
            aria-label="Buka menu navigasi"
            className="lg:hidden w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
          >
            <Menu size={18} aria-hidden="true" />
          </button>

          <Suspense fallback={<LiveDateTimeLabel />}>
            <TopBarBreadcrumb />
          </Suspense>
        </div>

        {/* Right: Refresh + Real Notification Bell + Profile Pill */}
        <div className="flex items-center gap-2 shrink-0">
          {showRefresh && onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              aria-label="Muat ulang data"
              title="Muat ulang data"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/18 border border-white/10 text-[#E2E8F0] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
            >
              <RefreshCw
                size={14}
                aria-hidden="true"
                className={feedLoading ? "animate-spin text-[#FACC15]" : ""}
              />
            </button>
          )}

          <NavbarNotificationBell />

          <UserProfileTrigger
            fullName={fullName}
            roleLabel={roleLabel}
            avatarUrl={avatarUrl}
            tone="dark"
            onClick={onOpenProfile}
          />
        </div>
      </div>

      {/* Soft recessed canvas top-fade when scrolled: keeps #0E2454 L-frame 100% solid & connected while giving smooth depth to scrolling content */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -bottom-5 h-5 bg-gradient-to-b from-[#EEF2F7] via-[#EEF2F7]/75 to-transparent transition-opacity duration-200 ${
          isScrolled ? "opacity-100" : "opacity-0"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -bottom-2 h-2 bg-gradient-to-b from-[#0E2454]/12 to-transparent transition-opacity duration-200 ${
          isScrolled ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Inverted concave corner fillet — always solid #0E2454 so navbar & sidebar stay 1 unbroken L-frame */}
      <span
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -bottom-6 left-0 z-10 w-6 h-6 bg-[#0E2454]"
        style={{
          maskImage:
            "radial-gradient(circle 24px at 100% 100%, transparent 23.5px, black 24px)",
          WebkitMaskImage:
            "radial-gradient(circle 24px at 100% 100%, transparent 23.5px, black 24px)",
        }}
      />
    </header>
  );
}
