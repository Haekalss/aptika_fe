"use client";

import React from "react";
import {
  Search,
  Plus,
  Layers,
  Loader2,
  RotateCcw,
  Building2,
  FileSpreadsheet,
  Monitor,
  Laptop,
  Cpu,
  X,
} from "lucide-react";
import type { DaftarAsetTiLookupData } from "@/services/api";

export interface AssetStatsSummary {
  total_aset: number;
  total_pc: number;
  total_laptop: number;
  total_peripheral: number;
}

export function AssetHeroAndStats({
  bidangName,
  stats,
  totalFromMeta,
}: {
  bidangName?: string;
  stats: AssetStatsSummary;
  totalFromMeta: number;
}) {
  const kpiCards = [
    {
      label: "Total Aset TI",
      value: stats.total_aset || totalFromMeta || 0,
      sub: "Terdaftar di katalog inventaris",
      icon: <Layers size={22} />,
      color: "blue" as const,
    },
    {
      label: "PC & Workstation",
      value: stats.total_pc || 0,
      sub: "Unit desktop & All-in-One",
      icon: <Monitor size={22} />,
      color: "blue" as const,
    },
    {
      label: "Laptop & Notebook",
      value: stats.total_laptop || 0,
      sub: "Perangkat kerja mobile",
      icon: <Laptop size={22} />,
      color: "emerald" as const,
    },
    {
      label: "Periferal & Jaringan",
      value: stats.total_peripheral || 0,
      sub: "Kamera, router, printer & display",
      icon: <Cpu size={22} />,
      color: "purple" as const,
    },
  ];

  const colorMap = {
    blue: {
      text: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/60",
      border: "border-blue-200/60 dark:border-blue-800/50",
    },
    emerald: {
      text: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950/60",
      border: "border-emerald-200/60 dark:border-emerald-800/50",
    },
    purple: {
      text: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-50 dark:bg-purple-950/60",
      border: "border-purple-200/60 dark:border-purple-800/50",
    },
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-7 text-white shadow-lg">
        <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
        <div className="absolute right-40 -top-10 w-44 h-44 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
              Daftar Aset Teknologi Informasi
            </h1>
            <p className="text-sm text-emerald-100 leading-relaxed">
              Inventarisasi, pengelolaan spesifikasi teknis, pemanfaatan, dan monitoring aset perangkat keras teknologi informasi di lingkungan Diskominfo Jawa Barat.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
              <Building2 size={16} className="text-emerald-300" />
              <span>
                Unit Kerja: <strong className="text-white">{bidangName || "Bidang Aplikasi Informatika"}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
              <FileSpreadsheet size={16} className="text-teal-200" />
              <span>
                Format Export: <strong className="text-teal-100">Microsoft Excel (.xlsx)</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, i) => {
          const colors = colorMap[card.color];
          return (
            <div
              key={i}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {card.label}
                </p>
                <h3 className={`text-2xl font-black ${colors.text}`}>{card.value}</h3>
                <p className="text-[11px] text-slate-400 mt-1">{card.sub}</p>
              </div>
              <div
                className={`w-12 h-12 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center ${colors.text}`}
              >
                {card.icon}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

interface AssetFilterToolbarProps {
  search: string;
  selectedCategory: string;
  selectedLocation: string;
  lookups: DaftarAsetTiLookupData;
  exportLoading: boolean;
  onSearchChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onLocationChange: (val: string) => void;
  onReset: () => void;
  onOpenExport: () => void;
  onOpenCreate: () => void;
}

export function AssetFilterToolbar({
  search,
  selectedCategory,
  selectedLocation,
  lookups,
  exportLoading,
  onSearchChange,
  onCategoryChange,
  onLocationChange,
  onReset,
  onOpenExport,
  onOpenCreate,
}: AssetFilterToolbarProps) {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama aset, kode, serial number, merek, PJ, lokasi..."
            className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400"
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onOpenExport}
            disabled={exportLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 hover:bg-teal-100 dark:hover:bg-teal-900/50 font-bold text-xs shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            title="Unduh seluruh daftar aset terfilter ke file format Excel (.xlsx)"
          >
            {exportLoading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <FileSpreadsheet size={15} />
            )}
            <span>Ekspor (Excel)</span>
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <Plus size={15} />
            <span>Tambah Aset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            Kategori Aset:
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="Semua Kategori">Semua Kategori</option>
            {lookups.kategoris.map((k) => (
              <option key={k.id} value={k.nama_kategori}>
                {k.nama_kategori}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            Lokasi Aset:
          </label>
          <select
            value={selectedLocation}
            onChange={(e) => onLocationChange(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="Lokasi Aset">Semua Lokasi</option>
            <option value="Semua Lokasi">Semua Lokasi</option>
            {lookups.lokasis.map((lok, idx) => (
              <option key={idx} value={lok}>
                {lok}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onReset}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold transition-all cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset Filter</span>
          </button>
        </div>
      </div>
    </div>
  );
}
