"use client";

import React from "react";
import { ChevronDown, Megaphone, Clock, RefreshCw, Pin } from "lucide-react";
import type {
  DashboardActivityItem,
  DashboardAnnouncementItem,
} from "./dashboardFeedService";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500",
  success: "bg-emerald-500",
  info: "bg-slate-400",
  warning: "bg-red-500",
};

const ACTIVITY_BADGE_MAP: Array<{ prefix: string; label: string; cls: string }> = [
  { prefix: "nd-", label: "Surat", cls: "bg-blue-50 text-blue-700" },
  { prefix: "pt-", label: "Pentest", cls: "bg-purple-50 text-purple-700" },
  { prefix: "kr-", label: "Kerentanan", cls: "bg-red-50 text-red-700" },
  { prefix: "mg-", label: "Magang", cls: "bg-amber-50 text-amber-700" },
  { prefix: "task-", label: "Tugas", cls: "bg-emerald-50 text-emerald-700" },
  { prefix: "ti-", label: "Permohonan TI", cls: "bg-sky-50 text-sky-700" },
  { prefix: "notif-", label: "Notifikasi", cls: "bg-slate-100 text-slate-700" },
];

export function getActivityBadge(id: string): { label: string; cls: string } {
  const match = ACTIVITY_BADGE_MAP.find((item) => id.startsWith(item.prefix));
  return match || { label: "Sistem", cls: "bg-slate-100 text-slate-700" };
}

const ANNOUNCEMENT_META: Record<
  string,
  { label: string; featured: string; border: string; dateBg: string; badge: string }
> = {
  "bg-blue-500": {
    label: "Info Layanan",
    featured: "from-[#0b2146] via-[#1e40af] to-[#3b82f6]",
    border: "border-l-blue-500",
    dateBg: "bg-blue-50 text-blue-700",
    badge: "bg-blue-50 text-blue-700",
  },
  "bg-amber-500": {
    label: "Agenda",
    featured: "from-[#b45309] via-[#d97706] to-[#f59e0b]",
    border: "border-l-amber-500",
    dateBg: "bg-amber-50 text-amber-700",
    badge: "bg-amber-50 text-amber-700",
  },
  "bg-emerald-500": {
    label: "Operasional",
    featured: "from-[#065f46] via-[#059669] to-[#10b981]",
    border: "border-l-emerald-500",
    dateBg: "bg-emerald-50 text-emerald-700",
    badge: "bg-emerald-50 text-emerald-700",
  },
};

function splitAnnouncementDate(date: string): { day: string; month: string } {
  const parts = String(date || "").split(" ");
  return { day: parts[0] || "-", month: (parts[1] || "").slice(0, 3) };
}

export function DashboardBottomFeedSection({
  liveActivities,
  liveAnnouncements,
  feedLoading,
  showAllActivities,
  onToggleShowAll,
  onRefresh,
}: {
  liveActivities: DashboardActivityItem[];
  liveAnnouncements: DashboardAnnouncementItem[];
  feedLoading: boolean;
  showAllActivities: boolean;
  onToggleShowAll: () => void;
  onRefresh: () => void;
}) {
  const visibleActivities = showAllActivities ? liveActivities : liveActivities.slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="relative overflow-hidden bg-white/70 dark:bg-[#071733]/80 backdrop-blur-md rounded-3xl shadow-sm border border-white/70 dark:border-slate-800 flex flex-col">
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-400" />
        <div className="p-6 flex flex-col flex-1">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <Clock size={20} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Aktivitas Terbaru
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pembaruan sistem & log pekerjaan pengguna
                </p>
              </div>
            </div>
            <button
              onClick={onRefresh}
              title="Muat ulang aktivitas"
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-200 text-slate-500 hover:text-blue-600 flex items-center justify-center transition-colors flex-shrink-0"
            >
              <RefreshCw size={15} className={feedLoading ? "animate-spin" : ""} />
            </button>
          </div>

          <div className="relative flex flex-col">
            <div className="absolute left-[21px] top-4 bottom-4 w-px bg-gradient-to-b from-blue-300 via-slate-200 to-transparent" />
            {visibleActivities.map((item, idx) => {
              const badge = getActivityBadge(String(item.id));
              return (
                <div key={item.id} className="relative flex items-start gap-4 py-2 group">
                  <div
                    className={`relative z-10 w-11 h-11 rounded-2xl flex items-center justify-center ${item.iconBg} ring-4 ring-white dark:ring-[#071733] flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform duration-300`}
                  >
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0 px-3 py-2 -mt-0.5 rounded-2xl border border-transparent group-hover:border-slate-100 group-hover:bg-white group-hover:shadow-sm transition-all duration-300">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-semibold">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[item.status] || "bg-slate-400"}`}
                        />
                        {item.time}
                      </span>
                      {idx === 0 && (
                        <span className="text-[10px] font-extrabold text-blue-600 tracking-wider">
                          • TERBARU
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug mt-1.5 line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-[12.5px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed line-clamp-2">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {liveActivities.length > 5 && (
            <button
              onClick={onToggleShowAll}
              className="mt-4 w-full py-2.5 rounded-xl border border-dashed border-blue-200 text-blue-600 text-xs font-bold hover:bg-blue-50 flex items-center justify-center gap-1.5 transition-colors"
            >
              {showAllActivities
                ? "Tampilkan lebih sedikit"
                : `Lihat semua aktivitas (${liveActivities.length})`}
              <ChevronDown
                size={14}
                className={`transition-transform ${showAllActivities ? "rotate-180" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      <div className="relative overflow-hidden bg-white/70 dark:bg-[#071733]/80 backdrop-blur-md rounded-3xl shadow-sm border border-white/70 dark:border-slate-800 flex flex-col">
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />
        <div className="p-6 flex flex-col flex-1">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
                <Megaphone size={20} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Pengumuman
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Informasi resmi & agenda pemeliharaan
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold flex-shrink-0">
              {liveAnnouncements.length} info
            </span>
          </div>

          <div className="flex flex-col gap-3.5">
            {liveAnnouncements.map((item, idx) => {
              const meta = ANNOUNCEMENT_META[item.color] || ANNOUNCEMENT_META["bg-blue-500"];
              const { day, month } = splitAnnouncementDate(item.date);

              if (idx === 0) {
                return (
                  <div
                    key={item.id}
                    className={`relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br ${meta.featured} shadow-lg`}
                  >
                    <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />
                    <div className="absolute right-4 bottom-2 opacity-15 pointer-events-none">
                      <Megaphone size={72} />
                    </div>
                    <div className="relative flex items-start gap-4">
                      <div className="flex-shrink-0 w-14 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-center py-2">
                        <div className="text-xl font-black leading-none">{day}</div>
                        <div className="text-[10px] font-bold uppercase tracking-wider mt-1 opacity-90">
                          {month}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/20 text-[10px] font-extrabold uppercase tracking-wider">
                            <Pin size={10} /> Sorotan
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-[15px] font-extrabold mt-2 leading-snug">{item.title}</p>
                        <p className="text-[12.5px] text-white/85 mt-1 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={item.id}
                  className={`group relative flex items-start gap-4 p-4 rounded-2xl bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 border-l-4 ${meta.border} shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300`}
                >
                  <div className={`flex-shrink-0 w-12 rounded-xl text-center py-1.5 ${meta.dateBg}`}>
                    <div className="text-lg font-black leading-none">{day}</div>
                    <div className="text-[9px] font-bold uppercase tracking-wider mt-0.5">{month}</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${meta.badge}`}
                    >
                      {meta.label}
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug mt-1.5">
                      {item.title}
                    </p>
                    <p className="text-[12.5px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed line-clamp-2">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
