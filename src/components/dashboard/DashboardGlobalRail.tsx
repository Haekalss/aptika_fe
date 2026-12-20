"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Layers,
  Briefcase,
  Users,
  ShieldCheck,
  Database,
  MessageSquare,
  ToggleRight,
  LogOut,
  ChevronRight,
  ChevronLeft,
  X,
} from "lucide-react";
import { AptikaBrandMark, TriColorBar } from "@/components/atomic";
import { Skeleton } from "@/components/ui/Skeleton";
import type { DashboardCardItem } from "./dashboardFeedService";
import {
  FOCUSED_MODULE_REGISTRY,
  isChildNavItemActive,
  resolveActiveModuleId,
  resolveFocusedModule,
  type FocusedModuleConfig,
  type ModuleChildMenuItem,
} from "./moduleNavConfig";
import { useGlidingPill } from "./useGlidingPill";

const MODULE_ICONS: Record<string, React.ElementType> = {
  "administrasi-surat": FileText,
  "manajemen-tugas-digital": Briefcase,
  magang: Users,
  "iki-report": Layers,
  smki: ShieldCheck,
  "data-master": Database,
  "whatsapp-bot": MessageSquare,
};

interface DashboardGlobalRailProps {
  cards?: DashboardCardItem[];
  loading?: boolean;
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export function DashboardGlobalRail({
  cards = [],
  loading = false,
  isAdmin = false,
  isSuperAdmin = false,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onLogout,
}: DashboardGlobalRailProps) {
  const pathname = usePathname() || "/dashboard";
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab");
  const focusedModule = resolveFocusedModule(pathname);
  const routeModuleId = focusedModule?.id ?? null;
  const activeModuleId = resolveActiveModuleId(pathname);

  const [prevRouteModuleId, setPrevRouteModuleId] = useState<string | null>(
    routeModuleId
  );
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(
    routeModuleId
  );
  // Keep the last opened module config mounted briefly during the GPU slide-out animation
  const [renderedModuleId, setRenderedModuleId] = useState<string | null>(
    routeModuleId
  );

  if (routeModuleId !== prevRouteModuleId) {
    setPrevRouteModuleId(routeModuleId);
    setExpandedModuleId(routeModuleId);
    if (routeModuleId) {
      setRenderedModuleId(routeModuleId);
    }
  }

  const isFocused = Boolean(expandedModuleId);
  const isDashboardActive = pathname === "/dashboard";

  const activeRootPillKey =
    !isDashboardActive && activeModuleId && !focusedModule
      ? activeModuleId
      : null;

  const activeExpandedConfig: FocusedModuleConfig | null = expandedModuleId
    ? FOCUSED_MODULE_REGISTRY.find((m) => m.id === expandedModuleId) || null
    : renderedModuleId
    ? FOCUSED_MODULE_REGISTRY.find((m) => m.id === renderedModuleId) || null
    : null;

  const matchedChild = activeExpandedConfig?.children.find(
    (entry): entry is ModuleChildMenuItem =>
      entry.kind !== "group" && isChildNavItemActive(entry, pathname, currentTab)
  );
  const activeChildPath = matchedChild?.path ?? null;

  const {
    rootContainerRef,
    rootPillRef,
    setRootItemRef,
    childListRef,
    childPillRef,
    setChildItemRef,
  } = useGlidingPill({
    activeRootKey: activeRootPillKey,
    activeChildKey: activeChildPath,
    isFocused,
    expandedModuleId,
    itemCount: cards.length,
  });

  useEffect(() => {
    cards.forEach((c) => router.prefetch(c.path));
  }, [cards, router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const go = (path: string) => {
    onCloseMobile();
    onNavigate(path);
  };

  const handleModuleClick = (card: DashboardCardItem) => {
    const hasChildren = FOCUSED_MODULE_REGISTRY.some((m) => m.id === card.id);
    if (hasChildren) {
      setRenderedModuleId(card.id);
      setExpandedModuleId((prev) => (prev === card.id ? null : card.id));
      return;
    }
    setExpandedModuleId(null);
    go(card.path);
  };

  const FocusedIcon = activeExpandedConfig
    ? MODULE_ICONS[activeExpandedConfig.id] || activeExpandedConfig.Icon
    : FileText;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden print:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        aria-label="Navigasi Modul APTIKA"
        className={`fixed inset-y-0 left-0 z-50 w-[256px] bg-[#0E2454] text-white flex flex-col transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-[3px] lg:h-[calc(100dvh-3px)] lg:translate-x-0 shrink-0 print:hidden ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <TriColorBar className="lg:hidden" />

        {/* Brand Header */}
        <div className="px-5 h-14 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setExpandedModuleId(null);
              go("/dashboard");
            }}
            className="min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-xl"
          >
            <AptikaBrandMark variant="sidebar" />
          </button>

          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu"
              className="lg:hidden w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* 2-Layer GPU-Composited Drill-Down Navigation (Zero layout thrash, 60fps smooth) */}
        <nav className="relative flex-1 min-h-0 flex flex-col px-3.5 py-5 overflow-hidden">
          {/* Pinned Dashboard Button */}
          <div className="relative z-20 shrink-0">
            <button
              type="button"
              aria-current={isDashboardActive ? "page" : undefined}
              onClick={() => {
                setExpandedModuleId(null);
                go("/dashboard");
              }}
              className={`w-full min-h-[44px] px-3.5 rounded-xl font-bold text-[13px] flex items-center gap-3 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                isDashboardActive
                  ? "bg-white text-[#0E2454] shadow-sm"
                  : "text-[#E2E8F0] hover:bg-white/10 hover:text-white"
              }`}
            >
              <LayoutDashboard
                size={18}
                aria-hidden="true"
                className={`shrink-0 transition-colors duration-200 ${
                  isDashboardActive ? "text-[#1B3B82]" : "text-[#93C5FD]"
                }`}
              />
              <span>Dashboard</span>
            </button>
          </div>

          {/* Section Eyebrow */}
          <p className="relative z-20 shrink-0 px-3.5 mt-5 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#93C5FD]">
            {isFocused ? "Modul Aktif" : "Modul Layanan"}
          </p>

          {/* GPU-Composited Stage for Root List <-> Focused Module Drill-Down */}
          <div className="relative flex-1 min-h-0 overflow-hidden">
            {/* LAYER 1: Root Modules List (Static heights -> pixel-perfect gliding pill) */}
            <div
              ref={rootContainerRef}
              aria-hidden={isFocused}
              className={`absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain sidebar-scroll transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] ${
                isFocused
                  ? "opacity-0 -translate-x-3 pointer-events-none"
                  : "opacity-100 translate-x-0 pointer-events-auto"
              }`}
            >
              <span
                ref={rootPillRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 right-0 top-0 rounded-xl bg-white shadow-sm opacity-0 transition-[transform,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              />

              {loading ? (
                <ul
                  role="status"
                  aria-label="Memuat menu navigasi"
                  className="relative z-10 space-y-2 pb-2"
                >
                  {["w-36", "w-40", "w-28", "w-32", "w-24", "w-36"].map(
                    (widthClass, idx) => (
                      <li
                        key={idx}
                        className="min-h-[42px] px-3.5 rounded-xl flex items-center gap-3"
                      >
                        <Skeleton
                          tone="navy"
                          className="w-4 h-4 rounded-md shrink-0"
                        />
                        <Skeleton
                          tone="navy"
                          className={`h-3.5 rounded-md ${widthClass}`}
                        />
                      </li>
                    )
                  )}
                </ul>
              ) : (
                <>
                  <ul className="relative z-10 space-y-1 pb-2">
                    {cards.map((card) => {
                      const IconComponent = MODULE_ICONS[card.id] || FileText;
                      const moduleConfig = FOCUSED_MODULE_REGISTRY.find(
                        (m) => m.id === card.id
                      );
                      const isDirectActive =
                        !moduleConfig && activeRootPillKey === card.id;
                      const isParentRouteActive =
                        Boolean(moduleConfig) && activeModuleId === card.id;

                      return (
                        <li key={card.id}>
                          <button
                            ref={setRootItemRef(card.id)}
                            type="button"
                            tabIndex={isFocused ? -1 : 0}
                            aria-expanded={moduleConfig ? false : undefined}
                            aria-current={isDirectActive ? "page" : undefined}
                            onMouseEnter={() => router.prefetch(card.path)}
                            onClick={() => handleModuleClick(card)}
                            className={`w-full min-h-[42px] px-3.5 rounded-xl text-[13px] flex items-center justify-between gap-2 transition-colors duration-200 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                              isDirectActive
                                ? "text-[#0E2454] font-bold"
                                : isParentRouteActive
                                ? "bg-[#1B3B82] border border-white/15 text-white font-extrabold shadow-sm hover:bg-[#234899]"
                                : "text-[#E2E8F0] hover:bg-white/10 hover:text-white font-medium border border-transparent"
                            }`}
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              <IconComponent
                                size={17}
                                aria-hidden="true"
                                className={`shrink-0 transition-colors duration-200 ${
                                  isDirectActive
                                    ? "text-[#1B3B82]"
                                    : isParentRouteActive
                                    ? "text-[#FACC15]"
                                    : "text-[#93C5FD]"
                                }`}
                              />
                              <span className="truncate">{card.title}</span>
                            </span>

                            {moduleConfig && (
                              <ChevronRight
                                size={15}
                                aria-hidden="true"
                                className="shrink-0 text-[#93C5FD]/80"
                              />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {isAdmin && (
                    <div className="relative z-10 mt-3 pt-3 border-t border-white/10">
                      <p className="px-3.5 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#93C5FD]">
                        Administrasi
                      </p>
                      <ul className="space-y-1 pb-2">
                        <li>
                          <button
                            ref={setRootItemRef("admin-users")}
                            type="button"
                            tabIndex={isFocused ? -1 : 0}
                            aria-current={
                              activeRootPillKey === "admin-users"
                                ? "page"
                                : undefined
                            }
                            onMouseEnter={() => router.prefetch("/admin/users")}
                            onClick={() => {
                              setExpandedModuleId(null);
                              go("/admin/users");
                            }}
                            className={`w-full min-h-[42px] px-3.5 rounded-xl text-[13px] flex items-center gap-3 transition-colors duration-200 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                              activeRootPillKey === "admin-users"
                                ? "text-[#0E2454] font-bold"
                                : "text-[#E2E8F0] hover:bg-white/10 hover:text-white font-medium"
                            }`}
                          >
                            <Users
                              size={17}
                              aria-hidden="true"
                              className={`shrink-0 transition-colors duration-200 ${
                                activeRootPillKey === "admin-users"
                                  ? "text-[#1B3B82]"
                                  : "text-[#93C5FD]"
                              }`}
                            />
                            <span className="truncate">Manajemen Pengguna</span>
                          </button>
                        </li>

                        {isSuperAdmin && (
                          <li>
                            <button
                              ref={setRootItemRef("admin-service-matrix")}
                              type="button"
                              tabIndex={isFocused ? -1 : 0}
                              aria-current={
                                activeRootPillKey === "admin-service-matrix"
                                  ? "page"
                                  : undefined
                              }
                              onMouseEnter={() =>
                                router.prefetch("/admin/service-matrix")
                              }
                              onClick={() => {
                                setExpandedModuleId(null);
                                go("/admin/service-matrix");
                              }}
                              className={`w-full min-h-[42px] px-3.5 rounded-xl text-[13px] flex items-center gap-3 transition-colors duration-200 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                                activeRootPillKey === "admin-service-matrix"
                                  ? "text-[#0E2454] font-bold"
                                  : "text-[#E2E8F0] hover:bg-white/10 hover:text-white font-medium"
                              }`}
                            >
                              <ToggleRight
                                size={17}
                                aria-hidden="true"
                                className={`shrink-0 transition-colors duration-200 ${
                                  activeRootPillKey === "admin-service-matrix"
                                    ? "text-[#1B3B82]"
                                    : "text-[#93C5FD]"
                                }`}
                              />
                              <span className="truncate">Matriks Layanan</span>
                            </button>
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* LAYER 2: Focused Module View (Pinned Parent + Scrollable Children Only) */}
            <div
              aria-hidden={!isFocused}
              className={`absolute inset-0 flex flex-col transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] ${
                isFocused
                  ? "opacity-100 translate-x-0 pointer-events-auto"
                  : "opacity-0 translate-x-4 pointer-events-none"
              }`}
            >
              {activeExpandedConfig && (
                <>
                  <button
                    type="button"
                    tabIndex={isFocused ? 0 : -1}
                    aria-expanded={isFocused}
                    title="Klik untuk menampilkan semua modul"
                    onClick={() => setExpandedModuleId(null)}
                    className="shrink-0 w-full min-h-[42px] px-3.5 rounded-xl text-[13px] flex items-center justify-between gap-2 bg-[#1B3B82] border border-white/15 text-white font-extrabold shadow-sm hover:bg-[#234899] transition-colors duration-200 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <FocusedIcon
                        size={17}
                        aria-hidden="true"
                        className="shrink-0 text-[#FACC15]"
                      />
                      <span className="truncate">
                        {activeExpandedConfig.title}
                      </span>
                    </span>
                    <ChevronLeft
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-[#FACC15]"
                    />
                  </button>

                  <ul
                    ref={childListRef}
                    className="relative mt-2 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain sidebar-scroll pl-2.5 ml-3 pr-1 pb-2 border-l border-white/15 space-y-1"
                  >
                    <span
                      ref={childPillRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-2.5 right-1 top-0 rounded-xl bg-white shadow-sm opacity-0 transition-[transform,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                    />

                    {activeExpandedConfig.children.map((entry, idx) => {
                      if (entry.kind === "group") {
                        return (
                          <li
                            key={`grp-${entry.label}-${idx}`}
                            className="relative z-10 pt-2.5 pb-1 px-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[#93C5FD]/90 select-none"
                          >
                            {entry.label}
                          </li>
                        );
                      }

                      const ChildIcon = entry.Icon;
                      const active = isChildNavItemActive(
                        entry,
                        pathname,
                        currentTab
                      );

                      return (
                        <li key={entry.path} className="relative z-10">
                          <button
                            ref={setChildItemRef(entry.path)}
                            type="button"
                            tabIndex={isFocused ? 0 : -1}
                            aria-current={active ? "page" : undefined}
                            onMouseEnter={() => router.prefetch(entry.path)}
                            onClick={() => go(entry.path)}
                            className={`w-full min-h-[38px] px-3 rounded-xl text-[12.5px] flex items-center gap-2.5 transition-colors duration-200 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                              active
                                ? "text-[#0E2454] font-bold"
                                : "text-[#E2E8F0] hover:bg-white/10 hover:text-white font-medium"
                            }`}
                          >
                            <ChildIcon
                              size={15}
                              aria-hidden="true"
                              className={`shrink-0 transition-colors duration-200 ${
                                active ? "text-[#1B3B82]" : "text-[#93C5FD]"
                              }`}
                            />
                            <span className="truncate">{entry.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </div>
          </div>
        </nav>

        {/* Bottom Action: Logout */}
        <div className="p-3.5 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onLogout();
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
    </>
  );
}
