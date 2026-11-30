"use client";

import React from "react";
import {
  FileText,
  Layers,
  Briefcase,
  ShieldCheck,
  Building2,
  Eye,
  ChevronDown,
} from "lucide-react";
import type { BidangMatrixItem } from "./dashboardFeedService";

function IsometricIllustration() {
  return (
    <div className="relative w-[340px] h-[180px] flex items-center justify-center pointer-events-none select-none">
      <div className="absolute inset-0 bg-cyan-400/20 blur-2xl rounded-full transform scale-75" />
      <div className="relative z-10 w-[210px] h-[130px] rounded-xl bg-gradient-to-tr from-slate-900/90 to-blue-950/95 border border-white/30 backdrop-blur-md shadow-2xl p-2.5 flex flex-col justify-between transform -rotate-3 hover:rotate-0 transition-transform duration-500">
        <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
          <div className="flex gap-1">
            <span className="w-2 h-2 rounded-full bg-red-400/80" />
            <span className="w-2 h-2 rounded-full bg-yellow-400/80" />
            <span className="w-2 h-2 rounded-full bg-green-400/80" />
          </div>
          <span className="text-[8px] text-cyan-200/80 font-mono">dashboard.preview</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 my-auto">
          <div className="h-9 bg-blue-500/25 border border-blue-400/30 rounded-md p-1 flex flex-col justify-between">
            <div className="w-3 h-3 rounded bg-blue-400/60" />
            <div className="w-full h-1 bg-white/40 rounded-full" />
          </div>
          <div className="h-9 bg-purple-500/25 border border-purple-400/30 rounded-md p-1 flex flex-col justify-between">
            <div className="w-3 h-3 rounded bg-purple-400/60" />
            <div className="w-full h-1 bg-white/40 rounded-full" />
          </div>
          <div className="h-9 bg-emerald-500/25 border border-emerald-400/30 rounded-md p-1 flex flex-col justify-between">
            <div className="w-3 h-3 rounded bg-emerald-400/60" />
            <div className="w-full h-1 bg-white/40 rounded-full" />
          </div>
        </div>

        <div className="h-6 w-full bg-white/5 border border-white/10 rounded-md flex items-end gap-1 px-1.5 pb-1">
          <div className="w-1/6 h-[40%] bg-cyan-400 rounded-t-xs" />
          <div className="w-1/6 h-[70%] bg-blue-400 rounded-t-xs" />
          <div className="w-1/6 h-[50%] bg-indigo-400 rounded-t-xs" />
          <div className="w-1/6 h-[90%] bg-purple-400 rounded-t-xs" />
          <div className="w-1/6 h-[65%] bg-pink-400 rounded-t-xs" />
          <div className="w-1/6 h-[100%] bg-emerald-400 rounded-t-xs" />
        </div>
      </div>

      <div className="absolute right-6 top-3 z-20 w-11 h-11 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 shadow-xl shadow-rose-900/40 border border-white/30 flex items-center justify-center transform rotate-12">
        <FileText size={18} className="text-white" />
      </div>
      <div className="absolute left-8 top-4 z-20 w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-900/40 border border-white/30 flex items-center justify-center transform -rotate-12">
        <ShieldCheck size={18} className="text-white" />
      </div>
      <div className="absolute right-12 -bottom-2 z-20 w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-xl shadow-purple-900/40 border border-white/30 flex items-center justify-center transform rotate-6">
        <Layers size={20} className="text-white" />
      </div>
      <div className="absolute left-10 bottom-2 z-20 w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-teal-900/40 border border-white/30 flex items-center justify-center transform rotate-12">
        <Briefcase size={16} className="text-white" />
      </div>
    </div>
  );
}

export function DashboardHeroBanner({
  isSuperAdmin,
  cardsCount,
}: {
  isSuperAdmin: boolean;
  cardsCount: number;
}) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-[#071733] via-[#0f2e60] to-[#1d4ed8] rounded-3xl text-white shadow-xl min-h-[195px]">
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent pointer-events-none z-20" />
      <div
        className="absolute inset-0 opacity-[0.16] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-blue-400/25 blur-3xl pointer-events-none" />
      <div className="absolute left-1/3 -top-10 w-64 h-64 rounded-full bg-cyan-400/20 blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 px-6 py-6 sm:px-8">
        <div className="flex-1 min-w-0 max-w-lg">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 text-cyan-200 text-xs font-bold backdrop-blur-sm border border-white/20 mb-3">
            🌟 <span>Selamat Datang di</span>
            {isSuperAdmin && (
              <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-extrabold text-[10px] uppercase tracking-wider">
                Super Admin
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-2 leading-tight">
            APTIKA <span className="text-cyan-300">TOOLS</span>
          </h1>
          <p className="text-sm text-slate-100/90 leading-relaxed font-normal" suppressHydrationWarning>
            {isSuperAdmin
              ? "Sebagai Super Admin, Anda memiliki wewenang penuh untuk meninjau dan mengakses seluruh layanan lintas 7 Unit Kerja Diskominfo Jawa Barat."
              : "Platform pengelolaan dan rekapitulasi data Aplikasi Informatika Dinas Komunikasi dan Informatika Provinsi Jawa Barat. Silakan pilih modul service di bawah untuk memulai."}
          </p>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="hidden lg:flex items-center justify-center">
            <IsometricIllustration />
          </div>

          <div className="flex flex-col gap-2.5 flex-shrink-0">
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/15 min-w-[170px] shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
              <div>
                <div className="text-[11px] text-slate-300 font-medium">Status Sistem:</div>
                <div className="text-emerald-300 font-extrabold text-sm">Aktif</div>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/15 min-w-[170px] shadow-sm">
              <Layers size={18} className="text-cyan-300 flex-shrink-0" />
              <div suppressHydrationWarning>
                <div className="text-[11px] text-slate-300 font-medium">Total Modul:</div>
                <div className="text-white font-extrabold text-sm">{cardsCount} Layanan</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SuperAdminBidangSelector({
  selectedBidangId,
  bidangMatrixList,
  matrixLoading,
  onSelectChange,
}: {
  selectedBidangId: string;
  bidangMatrixList: BidangMatrixItem[];
  matrixLoading: boolean;
  onSelectChange: (id: string) => void;
}) {
  return (
    <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border border-amber-500/30 dark:border-amber-500/20 rounded-2xl p-5 shadow-sm space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
            <Building2 size={18} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-amber-300">
              Mode Pengawasan Super Admin: Tinjau Layanan Per Bidang
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Pilih unit kerja untuk melihat ketersediaan & konfigurasi layanan aktif.
            </p>
          </div>
        </div>
        <div className="relative flex-shrink-0 min-w-[240px]">
          <select
            value={selectedBidangId}
            onChange={(e) => onSelectChange(e.target.value)}
            disabled={matrixLoading}
            className="w-full pl-9 pr-8 py-2.5 text-xs font-bold rounded-xl bg-white dark:bg-[#0b1630] border-2 border-amber-500/40 text-slate-800 dark:text-amber-200 focus:outline-none focus:border-amber-500 shadow-sm appearance-none cursor-pointer"
          >
            <option value="all">🌐 Semua Bidang (Akses Super Admin)</option>
            {bidangMatrixList.map((b) => (
              <option key={b.bidang_id} value={String(b.bidang_id)}>
                🏛️ [{b.bidang_code}] {b.bidang_name}
              </option>
            ))}
          </select>
          <Eye size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 pointer-events-none" />
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-500 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
