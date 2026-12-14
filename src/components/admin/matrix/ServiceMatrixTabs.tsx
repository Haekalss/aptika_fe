import * as React from "react";

export interface ServiceMatrixTab {
  key: string;
  label: string;
  Icon: React.ElementType;
}

export interface ServiceMatrixTabsProps {
  tabs: ServiceMatrixTab[];
  activeKey: string;
  onSelect: (key: string) => void;
}

/** Molecule: tab kategori matriks layanan (navy, underline aktif). */
export function ServiceMatrixTabs({
  tabs,
  activeKey,
  onSelect,
}: ServiceMatrixTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Kategori Layanan"
      className="flex flex-wrap items-center gap-x-1 gap-y-1 border-b border-[#DCE4F0] bg-[#F8FAFC]/70 px-4 sm:px-5 dark:border-[#243A5E] dark:bg-white/5"
    >
      {tabs.map(({ key, label, Icon }) => {
        const isActive = activeKey === key;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(key)}
            className={`relative inline-flex min-h-[42px] items-center gap-2 px-3 py-2 text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
              isActive
                ? "text-[#0E2454] dark:text-white"
                : "text-[#526077] hover:text-[#0E2454] dark:text-slate-400"
            }`}
          >
            <Icon
              size={14}
              aria-hidden="true"
              className={isActive ? "text-[#1B3B82]" : "text-[#64748B]"}
            />
            <span>{label}</span>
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
