"use client";

import React, { useMemo, useState } from "react";
import { Clock, ChevronDown, Info } from "lucide-react";
import {
  ActivityFeedRow,
  FilterPillButton,
  SurfaceCard,
} from "@/components/atomic";
import type {
  DashboardActivityItem,
  DashboardAnnouncementItem,
} from "./dashboardFeedService";

type StatusFilter = "all" | "new" | "success" | "warning";

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  new: { label: "Baru", cls: "bg-[#EFF6FF] text-[#1B3B82]" },
  success: { label: "Aktif", cls: "bg-[#DCFCE7] text-[#006B37]" },
  warning: { label: "Perhatian", cls: "bg-[#FEF3C7] text-[#92400E]" },
  info: { label: "Info", cls: "bg-[#F1F5F9] text-[#475569]" },
};

const FILTER_TABS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "new", label: "Baru" },
  { key: "success", label: "Aktif" },
  { key: "warning", label: "Perhatian" },
];

interface DashboardActivityPanelProps {
  activities: DashboardActivityItem[];
  announcements: DashboardAnnouncementItem[];
  searchQuery: string;
  onResetSearch: () => void;
}

export function DashboardActivityPanel({
  activities,
  announcements,
  searchQuery,
  onResetSearch,
}: DashboardActivityPanelProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showAll, setShowAll] = useState(false);

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activities.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q)
      );
    });
  }, [activities, statusFilter, searchQuery]);

  const visibleActivities = showAll
    ? filteredActivities
    : filteredActivities.slice(0, 6);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <SurfaceCard
        as="section"
        aria-label="Aktivitas Terbaru"
        className="xl:col-span-8"
      >
        <div className="px-5 py-4 border-b border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock size={16} aria-hidden="true" className="text-[#1B3B82]" />
            <h2 className="text-sm font-extrabold text-[#0F172A]">
              Aktivitas Terbaru
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[11px] font-bold text-[#475569]">
              {filteredActivities.length}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Filter status aktivitas"
            className="flex items-center gap-1.5 overflow-x-auto"
          >
            {FILTER_TABS.map((tab) => (
              <FilterPillButton
                key={tab.key}
                selected={statusFilter === tab.key}
                onClick={() => {
                  setStatusFilter(tab.key);
                  setShowAll(false);
                }}
              >
                {tab.label}
              </FilterPillButton>
            ))}
          </div>
        </div>

        {visibleActivities.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-bold text-[#0F172A]">
              Tidak ada aktivitas yang cocok
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              {searchQuery
                ? `Kata kunci "${searchQuery}" tidak ditemukan.`
                : "Belum ada catatan aktivitas pada kategori ini."}
            </p>
            {(searchQuery || statusFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("all");
                  onResetSearch();
                }}
                className="mt-3.5 px-4 min-h-[38px] rounded-xl bg-[#EFF6FF] text-[#1B3B82] text-xs font-bold hover:bg-[#DBEAFE] transition-colors cursor-pointer"
              >
                Tampilkan Semua
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-[#F1F5F9]">
            {visibleActivities.map((item) => {
              const badge = STATUS_BADGE[item.status] || STATUS_BADGE.info;
              return (
                <ActivityFeedRow
                  key={item.id}
                  icon={item.icon}
                  iconBg={item.iconBg}
                  title={item.title}
                  desc={item.desc}
                  time={item.time}
                  badgeLabel={badge.label}
                  badgeCls={badge.cls}
                />
              );
            })}
          </ul>
        )}

        {filteredActivities.length > 6 && (
          <div className="px-5 py-3 border-t border-[#F1F5F9] bg-[#F8FAFC]/60">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="w-full min-h-[38px] text-xs font-bold text-[#1B3B82] hover:bg-[#EFF6FF] rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
            >
              <span>
                {showAll
                  ? "Tampilkan lebih sedikit"
                  : `Lihat semua (${filteredActivities.length})`}
              </span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition-transform ${showAll ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        )}
      </SurfaceCard>

      <SurfaceCard
        as="aside"
        aria-label="Ringkasan Sistem"
        className="xl:col-span-4"
      >
        <div className="px-5 py-4 border-b border-[#F1F5F9] flex items-center gap-2">
          <Info size={16} aria-hidden="true" className="text-[#007A42]" />
          <h2 className="text-sm font-extrabold text-[#0F172A]">
            Ringkasan Sistem
          </h2>
        </div>

        <div className="p-5 space-y-4">
          {announcements.slice(0, 3).map((item) => (
            <div
              key={item.id}
              className="pb-4 last:pb-0 border-b last:border-b-0 border-[#F1F5F9]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#0F172A] leading-snug">
                  {item.title}
                </p>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed mt-1">
                {item.desc}
              </p>
              <span className="block text-[11px] text-[#64748B] mt-1.5">
                {item.date}
              </span>
            </div>
          ))}
        </div>
      </SurfaceCard>
    </div>
  );
}
