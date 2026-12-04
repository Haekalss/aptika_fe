"use client";

import React from "react";
import { FileText, Clock, Trash2, Building2, ChevronRight } from "lucide-react";
import { BeritaAcaraStats } from "@/services/api";

interface BeritaAcaraHeaderProps {
  bidangName?: string;
  stats: BeritaAcaraStats;
  onResetSearch: () => void;
}

export function BeritaAcaraHeader({
  bidangName,
  stats,
  onResetSearch,
}: BeritaAcaraHeaderProps) {
  const kpiCards = [
    {
      title: "Total Data",
      val: stats.total_data,
      sub: "Berita acara tersimpan",
      icon: <FileText size={20} />,
      color: "emerald",
      onClick: onResetSearch,
    },
    {
      title: "Data Hari Ini",
      val: stats.data_hari_ini,
      sub: "Ditambahkan hari ini",
      icon: <Clock size={20} />,
      color: "emerald",
    },
    {
      title: "Data Dihapus",
      val: stats.data_dihapus,
      sub: "Dalam periode ini",
      icon: <Trash2 size={20} />,
      color: "rose",
    },
  ];

  return (
    <>
      <div className="relative overflow-hidden bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] rounded-2xl p-6 sm:p-8 text-white shadow-lg">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
        <div className="absolute right-36 -top-12 w-48 h-48 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white flex-shrink-0 shadow-inner">
              <FileText size={26} />
            </div>
            <div className="max-w-2xl">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1.5">
                Berita Acara Penghancuran Media
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-normal">
                Kelola data berita acara penghancuran media sesuai dengan
                formulir FR014-SMKI dengan mudah dan terstruktur.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 flex-shrink-0">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold text-emerald-50 shadow-sm">
              <Building2 size={16} className="text-emerald-300" />
              <span>
                Unit Kerja:{" "}
                <strong className="text-white font-bold">
                  {bidangName || "Unit Kerja Bidang Informatika"}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {kpiCards.map((c) => (
          <div
            key={c.title}
            onClick={c.onClick}
            className={`group relative bg-white dark:bg-slate-900/90 rounded-2xl p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 hover:border-${c.color}-500/50 hover:shadow-md transition-all flex flex-col justify-between ${
              c.onClick ? "cursor-pointer" : ""
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className={`w-10 h-10 rounded-xl bg-${c.color}-50 dark:bg-${c.color}-950/60 border border-${c.color}-200/70 dark:border-${c.color}-800/60 flex items-center justify-center text-${c.color}-600 dark:text-${c.color}-400 group-hover:scale-105 transition-transform`}
              >
                {c.icon}
              </div>
              <div className="text-slate-400">
                <ChevronRight size={18} />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                {c.title}
              </p>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {c.val}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                {c.sub}
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
