import { AlertTriangle, CheckCircle2, ShieldAlert, Trash2 } from "lucide-react";
import type { SmkiFr002Metrics } from "@/services/api";

export default function RiskRegisterMetrics({ metrics }: { metrics: SmkiFr002Metrics }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              TOTAL RISIKO
            </span>
            <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              {metrics.total_risiko}
            </div>
            <p className="text-xs text-slate-500 mt-1">Terdaftar dalam 5 Kategori Aset</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              RISIKO TINGGI / EKSTRIM
            </span>
            <div className="text-3xl font-black text-rose-600 dark:text-rose-400 mt-1">
              {metrics.risiko_tinggi_ekstrim}
            </div>
            <p className="text-xs text-slate-500 mt-1">Inherent Risk perlu pengendalian</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              RISIKO DAPAT DITERIMA
            </span>
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {metrics.risiko_dapat_diterima}
            </div>
            <p className="text-xs text-slate-500 mt-1">Setelah Existing Control & Mitigasi</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              DATA DIHAPUS
            </span>
            <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              {metrics.data_dihapus}
            </div>
            <p className="text-xs text-slate-500 mt-1">Dalam arsip / tempat sampah</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <Trash2 className="h-6 w-6" />
          </div>
        </div>
      </div>
    </div>
  );
}
