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
  LogOut,
  ChevronRight,
  X,
} from "lucide-react";
import { AptikaBrandMark, TriColorBar } from "@/components/atomic";
import type { DashboardCardItem } from "./dashboardFeedService";
import {
  FOCUSED_MODULE_REGISTRY,
  isChildNavItemActive,
  resolveActiveModuleId,
  resolveFocusedModule,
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
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export function DashboardGlobalRail({
  cards = [],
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

  if (routeModuleId !== prevRouteModuleId) {
    setPrevRouteModuleId(routeModuleId);
    setExpandedModuleId(routeModuleId);
  }

  const isFocused = Boolean(expandedModuleId);
  const isDashboardActive = pathname === "/dashboard";

  const activeRootPillKey = isDashboardActive
    ? "dashboard"
    : activeModuleId && !focusedModule
    ? activeModuleId
    : null;

  const activeExpandedConfig = expandedModuleId
    ? FOCUSED_MODULE_REGISTRY.find((m) => m.id === expandedModuleId) || null
    : null;

  const matchedChild = activeExpandedConfig?.children.find(
    (entry): entry is ModuleChildMenuItem =>
      entry.kind !== "group" && isChildNavItemActive(entry, pathname, currentTab)
  );
  const activeChildPath = matchedChild?.path ?? null;

  const {
    navRef,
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
      setExpandedModuleId((prev) => (prev === card.id ? null : card.id));
      return;
    }
    setExpandedModuleId(null);
    go(card.path);
  };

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
        className={`fixed inset-y-0 left-0 z-50 w-[256px] bg-[#0E2454] text-white flex flex-col transition-transform duration-300 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 shrink-0 print:hidden ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <TriColorBar />

        {/* Brand Header */}
        <div className="px-5 h-16 flex items-center justify-between gap-2 border-b border-white/10 shrink-0">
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

        {/* Vertical Accordion Morph Navigation (Pinned Mother Menu, Scrollable Child Menu Only) */}
        <nav
          ref={navRef}
          className="relative flex-1 min-h-0 flex flex-col px-3.5 py-5 overflow-hidden"
        >
          <span
            ref={rootPillRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 right-3.5 top-0 rounded-xl bg-white shadow-sm opacity-0 transition-[transform,height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />

          <div className="relative z-10 shrink-0">
            <button
              ref={setRootItemRef("dashboard")}
              type="button"
              aria-current={isDashboardActive ? "page" : undefined}
              onClick={() => {
                setExpandedModuleId(null);
                go("/dashboard");
              }}
              className={`w-full min-h-[44px] px-3.5 rounded-xl font-bold text-[13px] flex items-center gap-3 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                isDashboardActive
                  ? "text-[#0E2454]"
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

          <p className="relative z-10 shrink-0 px-3.5 mt-5 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#93C5FD]">
            {isFocused ? "Modul Aktif" : "Modul Layanan"}
          </p>

          <ul
            className={`relative z-10 flex-1 min-h-0 flex flex-col ${
              isFocused
                ? "overflow-hidden"
                : "overflow-y-auto overscroll-contain sidebar-scroll"
            }`}
          >
            {cards.map((card) => {
              const IconComponent = MODULE_ICONS[card.id] || FileText;
              const moduleConfig = FOCUSED_MODULE_REGISTRY.find(
                (m) => m.id === card.id
              );
              const isThisExpanded = expandedModuleId === card.id;
              const isDirectActive =
                !moduleConfig && activeRootPillKey === card.id;
              const isParentRouteActive =
                Boolean(moduleConfig) && activeModuleId === card.id;
              const isHiddenSibling = isFocused && !isThisExpanded;

              return (
                <li
                  key={card.id}
                  aria-hidden={isHiddenSibling}
                  className={
                    isThisExpanded
                      ? "flex-1 min-h-0 flex flex-col mb-0 transition-all duration-300 ease-out"
                      : `grid shrink-0 transition-all duration-300 ease-out ${
                          isHiddenSibling
                            ? "grid-rows-[0fr] max-h-0 opacity-0 mb-0 pointer-events-none overflow-hidden"
                            : "grid-rows-[1fr] max-h-[60px] opacity-100 mb-1 last:mb-0"
                        }`
                  }
                >
                  <div
                    className={
                      isThisExpanded
                        ? "flex-1 min-h-0 flex flex-col overflow-hidden"
                        : "min-h-0 overflow-hidden"
                    }
                  >
                    <button
                      ref={setRootItemRef(card.id)}
                      type="button"
                      tabIndex={isHiddenSibling ? -1 : 0}
                      aria-expanded={moduleConfig ? isThisExpanded : undefined}
                      aria-current={isDirectActive ? "page" : undefined}
                      title={
                        isThisExpanded
                          ? "Klik untuk menampilkan semua modul"
                          : undefined
                      }
                      onMouseEnter={() => router.prefetch(card.path)}
                      onClick={() => handleModuleClick(card)}
                      className={`shrink-0 w-full min-h-[42px] px-3.5 rounded-xl text-[13px] flex items-center justify-between gap-2 transition-colors duration-200 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                        isDirectActive
                          ? "text-[#0E2454] font-bold"
                          : isThisExpanded || isParentRouteActive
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
                              : isThisExpanded || isParentRouteActive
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
                          className={`shrink-0 transition-transform duration-300 ${
                            isThisExpanded
                              ? "rotate-90 text-[#FACC15]"
                              : "rotate-0 text-[#93C5FD]/80"
                          }`}
                        />
                      )}
                    </button>

                    {moduleConfig && (
                      <div
                        className={
                          isThisExpanded
                            ? "flex-1 min-h-0 flex flex-col mt-2 opacity-100 transition-opacity duration-300 ease-out"
                            : "grid grid-rows-[0fr] opacity-0 mt-0 pointer-events-none transition-all duration-300 ease-out"
                        }
                      >
                        <ul
                          ref={isThisExpanded ? childListRef : undefined}
                          className={`relative pl-2.5 ml-3 border-l border-white/15 space-y-1 ${
                            isThisExpanded
                              ? "flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain sidebar-scroll pr-1 pb-2"
                              : "min-h-0 overflow-hidden"
                          }`}
                        >
                          {isThisExpanded && (
                            <span
                              ref={childPillRef}
                              aria-hidden="true"
                              className="pointer-events-none absolute left-2.5 right-1 top-0 rounded-xl bg-white shadow-sm opacity-0 transition-[transform,height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                            />
                          )}

                          {moduleConfig.children.map((entry, idx) => {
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
                                  ref={isThisExpanded ? setChildItemRef(entry.path) : undefined}
                                  type="button"
                                  tabIndex={isThisExpanded ? 0 : -1}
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
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Action: Logout */}
        <div className="p-3.5 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onLogout();
            }}
            className="group w-full min-h-[42px] px-2.5 rounded-xl hover:bg-white/10 active:scale-[0.99] text-[#E2E8F0] hover:text-white text-[13px] font-medium flex items-center gap-3 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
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
