"use client";

import React from "react";
import { Search, X, Loader2, FileDown, Plus, RotateCcw } from "lucide-react";
import { SoftwareLookupData } from "./useSoftwareStandar";

interface Props {
  search: string;
  setSearch: (v: string) => void;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  kategoriId: string;
  setKategoriId: (v: string) => void;
  tipeSoftwareId: string;
  setTipeSoftwareId: (v: string) => void;
  penyediaBarangId: string;
  setPenyediaBarangId: (v: string) => void;
  availableKategoris: SoftwareLookupData["kategoris"];
  availableTipes: SoftwareLookupData["tipe_softwares"];
  penyediaBarangs: SoftwareLookupData["penyedia_barangs"];
  downloadingDocx: boolean;
  onOpenExport: () => void;
  onOpenCreate: () => void;
  onResetFilter: () => void;
}

const selectCls =
  "w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 dark:text-slate-200";

export function SoftwareStandarToolbar({
  search, setSearch, setPage, kategoriId, setKategoriId,
  tipeSoftwareId, setTipeSoftwareId, penyediaBarangId, setPenyediaBarangId,
  availableKategoris, availableTipes, penyediaBarangs, downloadingDocx,
  onOpenExport, onOpenCreate, onResetFilter,
}: Props) {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Cari nama software, versi, vendor, atau kategori..."
            className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={onOpenExport}
            disabled={downloadingDocx}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 hover:bg-teal-100 dark:hover:bg-teal-900/50 font-bold text-xs shadow-sm transition-all disabled:opacity-50 cursor-pointer"
          >
            {downloadingDocx ? <Loader2 size={15} className="animate-spin" /> : <FileDown size={15} />}
            <span>Ekspor (DOCX)</span>
          </button>

          <button
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <Plus size={15} />
            <span>Tambah Software Standar</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            Kategori Lisensi:
          </label>
          <select value={kategoriId} onChange={(e) => { setKategoriId(e.target.value); setPage(1); }} className={selectCls}>
            <option value="">Semua Kategori</option>
            {availableKategoris.map((k) => (
              <option key={k.id} value={k.id}>{k.nama_kategori}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            Tipe Perangkat Lunak:
          </label>
          <select value={tipeSoftwareId} onChange={(e) => { setTipeSoftwareId(e.target.value); setPage(1); }} className={selectCls}>
            <option value="">Semua Tipe Software</option>
            {availableTipes.map((t) => (
              <option key={t.id} value={t.id}>{t.nama_tipe_software}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            Penyedia / Vendor:
          </label>
          <select value={penyediaBarangId} onChange={(e) => { setPenyediaBarangId(e.target.value); setPage(1); }} className={selectCls}>
            <option value="">Semua Penyedia / Vendor</option>
            {penyediaBarangs.map((p) => (
              <option key={p.id} value={p.id}>{p.nama_penyedia_barang}</option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={onResetFilter}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold transition-all"
          >
            <RotateCcw size={13} />
            <span>Reset Filter</span>
          </button>
        </div>
      </div>
    </div>
  );
}
