import React from "react";
import { Search, RotateCcw } from "lucide-react";
import { ScreeningKaryawanLookupData } from "@/services/api";

interface ScreeningFilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  selectedTahun: string;
  onTahunChange: (val: string) => void;
  selectedBidang: string;
  onBidangChange: (val: string) => void;
  selectedKesimpulan: string;
  onKesimpulanChange: (val: string) => void;
  lookup: ScreeningKaryawanLookupData;
  onReset: () => void;
}

export default function ScreeningFilterBar({
  search,
  onSearchChange,
  selectedTahun,
  onTahunChange,
  selectedBidang,
  onBidangChange,
  selectedKesimpulan,
  onKesimpulanChange,
  lookup,
  onReset,
}: ScreeningFilterBarProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
      <div className="md:col-span-5 relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari nama, jabatan, bidang..."
          className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
        />
      </div>

      <div className="md:col-span-2">
        <select
          value={selectedTahun}
          onChange={(e) => onTahunChange(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        >
          <option value="ALL">Semua Periode</option>
          {lookup.tahun_options.map((t) => (
            <option key={t} value={t}>
              Tahun {t}
            </option>
          ))}
        </select>
      </div>

      <div className="md:col-span-2">
        <select
          value={selectedBidang}
          onChange={(e) => onBidangChange(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        >
          <option value="ALL">Semua Bidang</option>
          {lookup.bidang.map((b) => (
            <option key={b.id_bidang} value={b.id_bidang}>
              {b.nama_bidang}
            </option>
          ))}
        </select>
      </div>

      <div className="md:col-span-2">
        <select
          value={selectedKesimpulan}
          onChange={(e) => onKesimpulanChange(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        >
          <option value="ALL">Semua Kelengkapan</option>
          <option value="Administrasi Lengkap">Administrasi Lengkap</option>
          <option value="Perlu melengkapi administrasi">Perlu Melengkapi</option>
        </select>
      </div>

      <div className="md:col-span-1 flex items-center">
        <button
          type="button"
          onClick={onReset}
          className="w-full py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          title="Reset Filter"
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
