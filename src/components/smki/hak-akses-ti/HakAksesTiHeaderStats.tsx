"use client";

import React from "react";
import {
  Plus,
  FileDown,
  FileText,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Building2,
  Lock,
} from "lucide-react";

interface Props {
  bidangName?: string;
  stats: {
    total_permohonan: number;
    permohonan_disetujui: number;
    akses_permanen: number;
    akses_sementara: number;
  };
  onOpenExport: () => void;
  onCreateClick: () => void;
}

export function HakAksesTiHeaderStats({
  bidangName,
  stats,
  onOpenExport,
  onCreateClick,
}: Props) {
  const statCards = [
    { label: "Total Permohonan", value: stats.total_permohonan, sub: "Dokumen", icon: <FileText size={22} />, color: "text-slate-600 bg-slate-100" },
    { label: "Permohonan Disetujui", value: stats.permohonan_disetujui, sub: "Verified", icon: <CheckCircle2 size={22} />, color: "text-emerald-600 bg-emerald-50" },
    { label: "Akses Permanen", value: stats.akses_permanen, sub: "In Queue", icon: <Clock size={22} />, color: "text-blue-600 bg-blue-50" },
    { label: "Akses Sementara", value: stats.akses_sementara, sub: "Limited Time", icon: <ShieldCheck size={22} />, color: "text-slate-600 bg-slate-100" },
  ];

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-7 text-white shadow-lg">
        <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
        <div className="absolute right-36 -top-12 w-48 h-48 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
              <Lock size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1.5">
                Formulir Hak Akses TI (FR-018)
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                Pencatatan, pengajuan, dan verifikasi permohonan hak akses sistem informasi, penetapan level &amp; jenis akses sesuai standar ISO 27001 SMKI.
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <ShieldCheck size={16} className="text-emerald-600" />
          <span>Kepatuhan Akses Pengguna Diskominfo Jawa Barat</span>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={onOpenExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-50 transition-all shadow-xs"
          >
            <FileText size={15} /> Cetak Rekap
          </button>
          <button
            onClick={onOpenExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 hover:bg-teal-100 font-bold text-xs transition-all shadow-xs"
          >
            <FileDown size={15} /> Ekspor (DOCX)
          </button>
          <button
            onClick={onCreateClick}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all"
          >
            <Plus size={15} /> Tambah Permohonan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((c, i) => (
          <div key={i} className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">{c.label}</p>
              <h3 className="text-3xl font-black text-slate-800 dark:text-white">{c.value}</h3>
              <p className="text-[11px] text-slate-400 mt-1">{c.sub}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.color}`}>{c.icon}</div>
          </div>
        ))}
      </div>
    </>
  );
}
