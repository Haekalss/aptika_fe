"use client";

import { FileDown, Loader2, Plus, RotateCcw, Search, X } from "lucide-react";
import { AsetSdmLookup } from "@/services/smki/daftarAsetSDM";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1";
const selectCls = `w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 ${focus}`;

interface AsetSdmFilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  pangkat: string;
  onPangkatChange: (val: string) => void;
  jabatan: string;
  onJabatanChange: (val: string) => void;
  unit: string;
  onUnitChange: (val: string) => void;
  lookup: AsetSdmLookup;
  hasFilter: boolean;
  onReset: () => void;
  exportLoading: boolean;
  onOpenExport: () => void;
  onCreate: () => void;
}

export default function AsetSdmFilterBar({
  search,
  onSearchChange,
  pangkat,
  onPangkatChange,
  jabatan,
  onJabatanChange,
  unit,
  onUnitChange,
  lookup,
  hasFilter,
  onReset,
  exportLoading,
  onOpenExport,
  onCreate,
}: AsetSdmFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <input
            type="text"
            aria-label="Cari aset SDM"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama, NIP, kode aset, atau jabatan..."
            className={`w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-xs font-medium text-slate-800 placeholder-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-400 ${focus}`}
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Hapus kata kunci"
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-slate-800 ${focus}`}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onOpenExport}
          disabled={exportLoading}
          title="Unduh daftar aset SDM ke file Excel (.xlsx), PDF, atau Word (.docx)"
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-700 hover:bg-teal-100 disabled:opacity-50 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300 dark:hover:bg-teal-900/50 ${focus}`}
        >
          {exportLoading ? (
            <Loader2 size={15} className="animate-spin" aria-hidden="true" />
          ) : (
            <FileDown size={15} aria-hidden="true" />
          )}
          <span>Ekspor (Excel / PDF / Word)</span>
        </button>
        <button
          type="button"
          onClick={onCreate}
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 ${focus}`}
        >
          <Plus size={15} aria-hidden="true" /> Tambah Aset SDM
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
        <div>
          <label htmlFor="f-pangkat" className="mb-1.5 block text-[11px] font-bold text-slate-700 dark:text-slate-200">
            Pangkat / Golongan
          </label>
          <select id="f-pangkat" value={pangkat} onChange={(e) => onPangkatChange(e.target.value)} className={selectCls}>
            <option value="">Semua Pangkat / Golongan</option>
            {lookup.pangkat_golongan.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="f-jabatan" className="mb-1.5 block text-[11px] font-bold text-slate-700 dark:text-slate-200">
            Jabatan
          </label>
          <select id="f-jabatan" value={jabatan} onChange={(e) => onJabatanChange(e.target.value)} className={selectCls}>
            <option value="">Semua Jabatan</option>
            {lookup.jabatan.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="f-unit" className="mb-1.5 block text-[11px] font-bold text-slate-700 dark:text-slate-200">
            Unit / Tim
          </label>
          <select id="f-unit" value={unit} onChange={(e) => onUnitChange(e.target.value)} className={selectCls}>
            <option value="">Semua Unit / Tim</option>
            {lookup.unit_kerja.map((o) => (
              <option key={o.id} value={String(o.id)}>{o.nama}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasFilter}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${focus}`}
        >
          <RotateCcw size={13} aria-hidden="true" /> Reset
        </button>
      </div>
    </div>
  );
}
