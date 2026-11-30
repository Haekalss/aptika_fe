"use client";

import { Layers, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { LaporanAuditStats } from "@/services/api";

export function LaporanAuditStatsCards({ stats }: { stats: LaporanAuditStats }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            TOTAL LAPORAN
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900">
            {stats.total_laporan}
          </h3>
          <p className="text-xs text-slate-500 font-medium">+2 dari bulan lalu</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
          <Layers className="w-6 h-6" />
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            SEDANG DITINJAU
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900">
            {stats.sedang_ditinjau}
          </h3>
          <p className="text-xs text-slate-500 font-medium">Menunggu persetujuan</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center text-sky-600">
          <Clock className="w-6 h-6" />
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            DRAFT
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900">
            {stats.total_draft}
          </h3>
          <p className="text-xs text-slate-500 font-medium">Perlu diselesaikan</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
          <AlertCircle className="w-6 h-6" />
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            SELESAI
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900">
            {stats.total_selesai}
          </h3>
          <p className="text-xs text-slate-500 font-medium">Audit telah difinalisasi</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
          <CheckCircle2 className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
