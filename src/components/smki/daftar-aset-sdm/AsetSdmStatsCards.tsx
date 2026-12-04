"use client";

import { BadgeCheck, Building2, FileDown, Layers, SquarePen, Users } from "lucide-react";
import { AsetSdmStats } from "@/services/smki/daftarAsetSDM";

interface AsetSdmStatsCardsProps {
  stats: AsetSdmStats;
  loading: boolean;
  isEmpty: boolean;
  bidangName?: string;
}

export default function AsetSdmStatsCards({ stats, loading, isEmpty, bidangName }: AsetSdmStatsCardsProps) {
  const statCards = [
    {
      label: "Total Aset SDM",
      value: stats.total_aset,
      sub: "Personel tercatat",
      icon: <Layers size={20} aria-hidden="true" />,
      tone: "text-blue-700 dark:text-blue-300",
      chip: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900",
    },
    {
      label: "Jumlah Jabatan",
      value: stats.total_jabatan,
      sub: "Jabatan yang terwakili",
      icon: <BadgeCheck size={20} aria-hidden="true" />,
      tone: "text-slate-700 dark:text-slate-200",
      chip: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    },
    {
      label: "Unit / Tim",
      value: stats.total_unit,
      sub: "Unit atau tim yang terwakili",
      icon: <SquarePen size={20} aria-hidden="true" />,
      tone: "text-purple-700 dark:text-purple-300",
      chip: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-900",
    },
  ];

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-7 text-white shadow-lg">
        <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
        <div className="absolute right-36 -top-12 w-48 h-48 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
              <Users size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1.5">
                Daftar Aset SDM
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                Inventaris sumber daya manusia, kompetensi, dan tanggung jawab dalam pengelolaan keamanan informasi.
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map((s) => (
          <div key={s.label} className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{s.label}</p>
              <p className={`mt-1 text-3xl font-black ${s.tone}`}>{loading && isEmpty ? "-" : s.value}</p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">{s.sub}</p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${s.chip}`}>{s.icon}</div>
          </div>
        ))}
      </div>
    </>
  );
}
