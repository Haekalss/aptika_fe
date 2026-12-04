"use client";

import React from "react";
import { Building2, FileDown, FileCheck2, Clock3, Layers } from "lucide-react";

const STAT_TONES = {
  teal: {
    value: "text-teal-600 dark:text-teal-400",
    icon: "bg-teal-50 dark:bg-teal-950/60 border-teal-200/60 dark:border-teal-800/50 text-teal-600 dark:text-teal-400",
  },
  emerald: {
    value: "text-emerald-600 dark:text-emerald-400",
    icon: "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/60 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400",
  },
  amber: {
    value: "text-amber-600 dark:text-amber-400",
    icon: "bg-amber-50 dark:bg-amber-950/60 border-amber-200/60 dark:border-amber-800/50 text-amber-600 dark:text-amber-400",
  },
  blue: {
    value: "text-blue-600 dark:text-blue-400",
    icon: "bg-blue-50 dark:bg-blue-950/60 border-blue-200/60 dark:border-blue-800/50 text-blue-600 dark:text-blue-400",
  },
};

interface PenyediaHeaderProps {
  bidangName?: string;
  stats: {
    total_penyedia: number;
    ba_lengkap: number;
    ba_menunggu: number;
    scope_berbeda: number;
  };
}

export function PenyediaHeader({ bidangName, stats }: PenyediaHeaderProps) {
  const cards = [
    { label: "Total Penyedia", value: stats.total_penyedia, sub: "Perusahaan", icon: <Building2 size={22} />, tone: STAT_TONES.teal },
    { label: "BA Lengkap", value: stats.ba_lengkap, sub: "Tersedia", icon: <FileCheck2 size={22} />, tone: STAT_TONES.emerald },
    { label: "BA Menunggu", value: stats.ba_menunggu, sub: "Tertunda", icon: <Clock3 size={22} />, tone: STAT_TONES.amber },
    { label: "Scope Berbeda", value: stats.scope_berbeda, sub: "Kategori", icon: <Layers size={22} />, tone: STAT_TONES.blue },
  ];

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-7 text-white shadow-lg">
        <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
        <div className="absolute right-36 -top-12 w-48 h-48 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Building2 size={22} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                Manajemen Daftar Penyedia Barang/Jasa
              </h1>
              <p className="text-sm text-emerald-100 leading-relaxed">
                Portal inventarisasi dan verifikasi rekanan penyedia barang dan jasa resmi organisasi, sesuai standar formulir SMKI FR-020.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
              <Building2 size={16} className="text-emerald-200" />
              <span>Unit Kerja: <strong className="text-white">{bidangName || "Semua Bidang"}</strong></span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
              <FileDown size={16} className="text-emerald-200" />
              <span>Format Ekspor: <strong className="text-white">Microsoft Word (.docx)</strong></span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <div key={i} className="p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">{card.label}</p>
              <h3 className={`text-2xl font-black ${card.tone.value}`}>{card.value}</h3>
              <p className="text-[11px] text-slate-400 mt-1">{card.sub}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${card.tone.icon}`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
