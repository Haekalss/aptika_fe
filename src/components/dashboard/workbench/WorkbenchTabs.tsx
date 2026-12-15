import * as React from "react";

import type {
  DashboardDomainCounts,
  WorkbenchDomainKey,
} from "../dashboardFeedService";
import { DOMAIN_TABS } from "./workbenchConfig";

export interface WorkbenchTabsProps {
  activeDomain: WorkbenchDomainKey;
  counts: DashboardDomainCounts;
  loading: boolean;
  onSelect: (domain: WorkbenchDomainKey) => void;
}

/** Molecule: tab domain meja kerja beserta jumlah entri. */
export function WorkbenchTabs({
  activeDomain,
  counts,
  loading,
  onSelect,
}: WorkbenchTabsProps) {
  const countLabel = (key: WorkbenchDomainKey): string => {
    if (key === "magang") {
      return counts.magang > 0 ? `${counts.magangAktif}/${counts.magang}` : "0";
    }
    return String(counts[key]);
  };

  return (
    <div
      role="tablist"
      aria-label="Kategori meja kerja"
      className="flex flex-wrap items-center gap-x-1 gap-y-0.5 border-b border-[#E2E8F0] bg-white px-4 sm:px-5"
    >
      {DOMAIN_TABS.map((tab) => {
        const selected = activeDomain === tab.key;
        const TabIcon = tab.Icon;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(tab.key)}
            className={`relative inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] sm:text-[13px] ${
              selected
                ? "text-[#0E2454]"
                : "text-[#526077] hover:text-[#0E2454]"
            }`}
          >
            <TabIcon
              size={15}
              aria-hidden="true"
              className={
                selected
                  ? "text-[#0E2454]"
                  : tab.key === "prioritas" && counts.prioritas > 0
                  ? "text-[#B45309]"
                  : "text-[#64748B]"
              }
            />
            <span>{tab.label}</span>
            {!loading && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums transition-colors ${
                  selected
                    ? "bg-[#0E2454] text-white"
                    : "bg-[#EEF3FA] text-[#475569]"
                }`}
              >
                {countLabel(tab.key)}
              </span>
            )}
            {selected && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-[#0E2454]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
