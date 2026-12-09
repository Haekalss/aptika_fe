"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  FileText,
  Briefcase,
  ShieldCheck,
  Users,
  Search,
  X,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { SurfaceCard } from "@/components/atomic";
import type {
  DashboardDomainCounts,
  DashboardWorkItem,
  WorkbenchDomainKey,
} from "./dashboardFeedService";

const STATUS_TONE_CLS: Record<DashboardWorkItem["statusTone"], string> = {
  navy: "bg-[#EEF3FA] text-[#0E2454]",
  green: "bg-[#E7F6EE] text-[#006B37]",
  amber: "bg-[#FEF3C7] text-[#92400E]",
  slate: "bg-[#F1F5F9] text-[#475569]",
};

interface DomainMeta {
  key: WorkbenchDomainKey;
  label: string;
  emptyTitle: string;
  emptyDesc: string;
  ctaLabel?: string;
  ctaPath?: string;
  Icon: React.ElementType;
}

const DOMAIN_TABS: DomainMeta[] = [
  {
    key: "prioritas",
    label: "Perlu Tindakan",
    emptyTitle: "Semua prioritas terkendali",
    emptyDesc:
      "Tidak ada advis kerentanan, draf pentest, pengajuan RFC, atau proyek mendesak saat ini.",
    Icon: AlertTriangle,
  },
  {
    key: "surat",
    label: "Surat & RFC",
    emptyTitle: "Belum ada dokumen surat atau RFC",
    emptyDesc: "Nota dinas, SPD, dan pengajuan perubahan TI terbaru akan tampil di sini.",
    ctaLabel: "Buka Administrasi Surat",
    ctaPath: "/administrasisurat",
    Icon: FileText,
  },
  {
    key: "proyek",
    label: "Proyek",
    emptyTitle: "Belum ada papan proyek tercatat",
    emptyDesc: "Daftar proyek berjalan dan penugasan tim digital akan muncul di sini.",
    ctaLabel: "Buka Manajemen Tugas Digital",
    ctaPath: "/manajementugasdigital",
    Icon: Briefcase,
  },
  {
    key: "keamanan",
    label: "Keamanan",
    emptyTitle: "Belum ada laporan pengujian atau advis",
    emptyDesc: "Hasil pentest dan pemberitahuan kerentanan keamanan akan tampil di sini.",
    ctaLabel: "Buka Layanan SMKI",
    ctaPath: "/smki",
    Icon: ShieldCheck,
  },
  {
    key: "magang",
    label: "Magang",
    emptyTitle: "Belum ada data peserta magang",
    emptyDesc: "Peserta yang sedang aktif maupun baru terdaftar akan muncul di sini.",
    ctaLabel: "Buka Layanan Magang",
    ctaPath: "/magang/dashboard",
    Icon: Users,
  },
];

interface DashboardWorkbenchProps {
  itemsByDomain: Record<WorkbenchDomainKey, DashboardWorkItem[]>;
  counts: DashboardDomainCounts;
  loading?: boolean;
  error?: string | null;
  onRetry: () => void;
  onNavigate: (path: string) => void;
}

export function DashboardWorkbench({
  itemsByDomain,
  counts,
  loading = false,
  error = null,
  onRetry,
  onNavigate,
}: DashboardWorkbenchProps) {
  const [activeDomain, setActiveDomain] =
    useState<WorkbenchDomainKey>("prioritas");
  const [query, setQuery] = useState("");

  const activeMeta =
    DOMAIN_TABS.find((t) => t.key === activeDomain) || DOMAIN_TABS[0];

  const getTabCountLabel = (key: WorkbenchDomainKey): string => {
    if (key === "magang") {
      return counts.magang > 0
        ? `${counts.magangAktif}/${counts.magang}`
        : "0";
    }
    return String(counts[key]);
  };

  const filteredItems = useMemo(() => {
    const list = itemsByDomain[activeDomain] || [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.statusLabel.toLowerCase().includes(q)
    );
  }, [itemsByDomain, activeDomain, query]);

  return (
    <SurfaceCard
      as="section"
      aria-label="Meja Kerja Operasional"
      className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)]"
    >
      {/* Clean White Header: Title + Inline Search on Row 1, Underline Tabs on Row 2 (Zero double-navbar & zero scrollbar!) */}
      <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-extrabold text-[#0E2454] tracking-tight">
            Meja Kerja
          </h3>
          <p className="text-[11px] font-medium text-[#526077] mt-0.5">
            Pantau antrean prioritas dan catatan terbaru lintas layanan
          </p>
        </div>

        <div className="relative w-full sm:w-[270px] shrink-0">
          <label htmlFor="workbench-search" className="sr-only">
            Cari data pada {activeMeta.label}
          </label>
          <Search
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#526077]"
          />
          <input
            id="workbench-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Cari di ${activeMeta.label}...`}
            className="w-full h-10 pl-9 pr-9 rounded-xl bg-[#F8FAFC] border border-[#DCE4F0] text-xs font-medium text-[#0F172A] placeholder:text-[#526077] focus:bg-white focus:border-[#1B3B82] focus:outline-none focus:ring-2 focus:ring-[#1B3B82]/15 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg text-[#526077] hover:bg-[#E2E8F0] hover:text-[#0F172A] flex items-center justify-center cursor-pointer"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Crisp Underline Tabs (Wraps cleanly on narrow screens, zero horizontal scrollbar) */}
      <div
        role="tablist"
        aria-label="Kategori meja kerja"
        className="px-4 sm:px-5 border-b border-[#E2E8F0] flex flex-wrap items-center gap-x-1 gap-y-0.5 bg-white"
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
              onClick={() => {
                setActiveDomain(tab.key);
                setQuery("");
              }}
              className={`relative min-h-[44px] px-3 py-2.5 text-xs sm:text-[13px] font-bold whitespace-nowrap inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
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
                  className={`px-1.5 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums transition-colors ${
                    selected
                      ? "bg-[#0E2454] text-white"
                      : "bg-[#EEF3FA] text-[#475569]"
                  }`}
                >
                  {getTabCountLabel(tab.key)}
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

      {/* Column Header (Desktop) */}
      {!loading && !error && filteredItems.length > 0 && (
        <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#526077]">
          <div className="col-span-6">Perihal / Judul</div>
          <div className="col-span-2">Kategori</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2 text-right">Pembaruan</div>
        </div>
      )}

      {/* Body States */}
      {loading ? (
        <div className="p-5 space-y-3.5" role="status" aria-live="polite">
          <p className="text-xs font-semibold text-[#526077]">
            Memuat data {activeMeta.label}...
          </p>
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-12 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]/60"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-10 text-center" role="alert">
          <div className="w-11 h-11 rounded-xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mx-auto mb-3">
            <AlertCircle size={20} aria-hidden="true" />
          </div>
          <p className="text-sm font-bold text-[#0F172A]">
            Gagal memuat data ruang kerja
          </p>
          <p className="text-xs text-[#526077] mt-1 max-w-sm mx-auto">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 px-4 min-h-[44px] rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Coba Muat Ulang</span>
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-10 text-center">
          {!query && activeDomain === "prioritas" && (
            <div className="w-11 h-11 rounded-xl bg-[#E7F6EE] text-[#007A42] flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={20} aria-hidden="true" />
            </div>
          )}
          <p className="text-sm font-bold text-[#0F172A]">
            {query
              ? `Tidak ada hasil untuk "${query}"`
              : activeMeta.emptyTitle}
          </p>
          <p className="text-xs text-[#526077] mt-1 max-w-md mx-auto">
            {query
              ? `Coba gunakan kata kunci lain pada tab ${activeMeta.label}.`
              : activeMeta.emptyDesc}
          </p>
          <div className="mt-4 flex justify-center">
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="px-4 min-h-[44px] rounded-xl bg-[#EEF3FA] text-[#0E2454] text-xs font-bold hover:bg-[#DCE7F7] transition-colors cursor-pointer"
              >
                Reset Pencarian
              </button>
            ) : (
              activeMeta.ctaLabel &&
              activeMeta.ctaPath && (
                <button
                  type="button"
                  onClick={() => onNavigate(activeMeta.ctaPath as string)}
                  className="px-4 min-h-[44px] rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {activeMeta.ctaLabel}
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-[#F1F5F9]">
          {filteredItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onNavigate(item.href)}
                className="group w-full text-left px-4 sm:px-5 py-3.5 min-h-[60px] grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center hover:bg-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82]"
              >
                <div className="md:col-span-6 min-w-0">
                  <p className="text-[13px] font-bold text-[#0F172A] group-hover:text-[#0E2454] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#526077] truncate mt-0.5">
                    {item.subtitle}
                  </p>
                </div>

                <div className="md:col-span-2 flex items-center gap-2 md:block">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[11px] font-bold text-[#334155] truncate max-w-full">
                    {item.tag}
                  </span>
                </div>

                <div className="md:col-span-2 flex items-center justify-between md:block">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold ${STATUS_TONE_CLS[item.statusTone]}`}
                  >
                    {item.statusLabel}
                  </span>
                  <span className="md:hidden text-[11px] font-medium text-[#526077]">
                    {item.timeLabel}
                  </span>
                </div>

                <div className="hidden md:flex md:col-span-2 items-center justify-end gap-2">
                  <span className="text-xs font-medium text-[#526077] tabular-nums">
                    {item.timeLabel}
                  </span>
                  <ChevronRight
                    size={15}
                    aria-hidden="true"
                    className="text-[#94A3B8] group-hover:text-[#0E2454] group-hover:translate-x-0.5 transition-all shrink-0"
                  />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Footer Link (shown only for module-specific tabs) */}
      {activeMeta.ctaLabel && activeMeta.ctaPath && (
        <div className="px-4 sm:px-5 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-end">
          <button
            type="button"
            onClick={() => onNavigate(activeMeta.ctaPath as string)}
            className="min-h-[38px] px-3 rounded-lg text-xs font-extrabold text-[#0E2454] hover:bg-[#EEF3FA] inline-flex items-center gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
          >
            <span>{activeMeta.ctaLabel}</span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </SurfaceCard>
  );
}
