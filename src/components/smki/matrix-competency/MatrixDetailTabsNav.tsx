"use client";

import { Info } from "lucide-react";
import { LEVEL_META, TABS, type TabId } from "./matrixHelpers";

interface MatrixDetailTabsNavProps {
  tab: TabId;
  onSelectTab: (tab: TabId) => void;
  roleGroupsCount: number;
  employeesCount: number;
  gapCount: number;
  trainingsCount: number;
}

export default function MatrixDetailTabsNav({
  tab,
  onSelectTab,
  roleGroupsCount,
  employeesCount,
  gapCount,
  trainingsCount,
}: MatrixDetailTabsNavProps) {
  const pillClass = (active: boolean) =>
    active
      ? "bg-emerald-800 text-emerald-100"
      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";

  const gapBadgeClass = (active: boolean) => {
    if (gapCount > 0) {
      return active
        ? "bg-rose-500 text-white"
        : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300";
    }
    return active ? "bg-emerald-800 text-emerald-100" : "bg-emerald-100 text-emerald-700";
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
          <Info size={15} className="text-emerald-600" />
          <span>Definisi Skala Kompetensi (K-006):</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {LEVEL_META.map((m) => (
            <span
              key={m.level}
              title={m.desc}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${m.pillCls}`}
            >
              <span className="font-extrabold">{m.level}</span>
              <span className="opacity-75">—</span>
              <span>{m.desc}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                active
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              <Icon size={15} />
              <span>{t.label}</span>
              {t.id === "roles" && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${pillClass(active)}`}>
                  {roleGroupsCount}
                </span>
              )}
              {t.id === "employees" && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${pillClass(active)}`}>
                  {employeesCount}
                </span>
              )}
              {t.id === "gap" && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${gapBadgeClass(active)}`}>
                  {gapCount > 0 ? `${gapCount} Gap` : "Sesuai"}
                </span>
              )}
              {t.id === "training" && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${pillClass(active)}`}>
                  {trainingsCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
