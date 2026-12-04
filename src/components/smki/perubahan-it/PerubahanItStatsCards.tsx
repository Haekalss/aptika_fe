"use client";

import React from "react";
import { Building2, CheckCircle2, Clock, FileDown, FilePen, GitPullRequest, Layers } from "lucide-react";
import type { PerubahanItStats } from "@/services/smki/perubahanIt";

interface Props {
  bidangName?: string;
  stats: PerubahanItStats;
  loadingInitial: boolean;
}

const card = "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/90";

export function PerubahanItStatsCards({ bidangName, stats, loadingInitial }: Props) {
  const kartu = [
    {
      label: "Total Permintaan",
      value: stats.total,
      sub: "Terdaftar di formulir FR-015",
      icon: <Layers size={20} aria-hidden="true" />,
      tone: "text-blue-600 dark:text-blue-400",
      chip: "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900",
    },
    {
      label: "Menunggu Persetujuan",
      value: stats.diajukan + stats.diterima,
      sub: "Perlu ditinjau & disetujui",
      icon: <Clock size={20} aria-hidden="true" />,
      tone: "text-amber-600 dark:text-amber-400",
      chip: "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900",
    },
    {
      label: "Disetujui",
      value: stats.disetujui,
      sub: "Siap dijadwalkan",
      icon: <CheckCircle2 size={20} aria-hidden="true" />,
      tone: "text-emerald-600 dark:text-emerald-400",
      chip: "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900",
    },
    {
      label: "Draf",
      value: stats.draft,
      sub: "Belum diajukan",
      icon: <FilePen size={20} aria-hidden="true" />,
      tone: "text-purple-600 dark:text-purple-400",
      chip: "bg-purple-50 text-purple-600 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-900",
    },
  ];

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-10 -bottom-10 h-56 w-56 rounded-full bg-emerald-400/20 blur-2xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
              <GitPullRequest size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1.5">
                Formulir Permintaan Perubahan TI
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                Pengelolaan permintaan perubahan teknologi informasi, termasuk latar belakang, rincian, risiko, solusi, biaya,
                dan waktu perubahan.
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kartu.map((k) => (
          <div key={k.label} className={`flex items-center justify-between p-5 ${card}`}>
            <div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{k.label}</p>
              <p className={`mt-1 text-3xl font-black ${k.tone}`}>{loadingInitial ? "-" : k.value}</p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{k.sub}</p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${k.chip}`}>{k.icon}</div>
          </div>
        ))}
      </div>
    </>
  );
}
