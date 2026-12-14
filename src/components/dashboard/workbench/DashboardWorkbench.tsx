"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";

import { SurfaceCard } from "@/components/atomic";
import type {
  DashboardDomainCounts,
  DashboardWorkItem,
  WorkbenchDomainKey,
} from "../dashboardFeedService";
import { DOMAIN_TABS } from "./workbenchConfig";
import { WorkbenchSearchHeader } from "./WorkbenchSearchHeader";
import { WorkbenchTabs } from "./WorkbenchTabs";
import { WorkbenchBody } from "./WorkbenchBody";

export interface DashboardWorkbenchProps {
  itemsByDomain: Record<WorkbenchDomainKey, DashboardWorkItem[]>;
  counts: DashboardDomainCounts;
  loading?: boolean;
  error?: string | null;
  onRetry: () => void;
  onNavigate: (path: string) => void;
}

/** Organism: meja kerja operasional lintas layanan. */
export function DashboardWorkbench({
  itemsByDomain,
  counts,
  loading = false,
  error = null,
  onRetry,
  onNavigate,
}: DashboardWorkbenchProps) {
  const [activeDomain, setActiveDomain] =
    React.useState<WorkbenchDomainKey>("prioritas");
  const [query, setQuery] = React.useState("");

  const activeMeta =
    DOMAIN_TABS.find((tab) => tab.key === activeDomain) || DOMAIN_TABS[0];

  const filteredItems = React.useMemo(() => {
    const list = itemsByDomain[activeDomain] || [];
    const keyword = query.trim().toLowerCase();
    if (!keyword) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.subtitle.toLowerCase().includes(keyword) ||
        item.tag.toLowerCase().includes(keyword) ||
        item.statusLabel.toLowerCase().includes(keyword)
    );
  }, [itemsByDomain, activeDomain, query]);

  return (
    <SurfaceCard
      as="section"
      aria-label="Meja Kerja Operasional"
      className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)]"
    >
      <WorkbenchSearchHeader
        activeLabel={activeMeta.label}
        query={query}
        onQueryChange={setQuery}
      />

      <WorkbenchTabs
        activeDomain={activeDomain}
        counts={counts}
        loading={loading}
        onSelect={(domain) => {
          setActiveDomain(domain);
          setQuery("");
        }}
      />

      <WorkbenchBody
        loading={loading}
        error={error}
        items={filteredItems}
        query={query}
        activeMeta={activeMeta}
        onRetry={onRetry}
        onNavigate={onNavigate}
        onResetQuery={() => setQuery("")}
      />

      {activeMeta.ctaLabel && activeMeta.ctaPath && (
        <div className="flex items-center justify-end border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={() => onNavigate(activeMeta.ctaPath as string)}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-3 text-xs font-extrabold text-[#0E2454] transition-colors hover:bg-[#EEF3FA] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
          >
            <span>{activeMeta.ctaLabel}</span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </SurfaceCard>
  );
}
