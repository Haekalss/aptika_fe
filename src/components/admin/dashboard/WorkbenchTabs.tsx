import * as React from "react";
import { Building2, ClipboardList } from "lucide-react";

import type { AdminWorkbenchTab } from "./auditLogConfig";

export interface WorkbenchTabsProps {
  activeTab: AdminWorkbenchTab;
  perBidangCount: number;
  onTabChange: (tab: AdminWorkbenchTab) => void;
}

/** Molecule: tab Audit Trail Log / Statistik Per Bidang. */
export function WorkbenchTabs({
  activeTab,
  perBidangCount,
  onTabChange,
}: WorkbenchTabsProps) {
  const tabs = [
    { key: "audit" as const, label: "Audit Trail Log", Icon: ClipboardList },
    {
      key: "bidang" as const,
      label: "Statistik Per Bidang",
      Icon: Building2,
      count: perBidangCount,
    },
  ];

  return (
    <div
      role="tablist"
      aria-label="Kategori Pengawasan Admin"
      className="flex flex-wrap items-center gap-x-1 gap-y-1 border-b border-[#DCE4F0] bg-[#F8FAFC]/70 px-4 sm:px-5"
    >
      {tabs.map(({ key, label, Icon, count }) => {
        const isActive = activeTab === key;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabChange(key)}
            className={`relative inline-flex min-h-[42px] items-center gap-2 px-3 py-2 text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
              isActive
                ? "text-[#0E2454]"
                : "text-[#526077] hover:text-[#0E2454]"
            }`}
          >
            <Icon
              size={14}
              aria-hidden="true"
              className={isActive ? "text-[#1B3B82]" : "text-[#64748B]"}
            />
            <span>{label}</span>
            {count !== undefined && count > 0 && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                  isActive
                    ? "bg-[#0E2454] text-white"
                    : "bg-[#E2E8F0] text-[#334155]"
                }`}
              >
                {count}
              </span>
            )}
            {isActive && (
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
