"use client";

import React, { useEffect, useRef } from "react";
import { AlertCircle, ChevronLeft, ChevronRight, Eye, Loader2, Pencil, Trash2 } from "lucide-react";

interface PenyediaTableProps {
  items: any[];
  loading: boolean;
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  selectedIds: number[];
  allPageSelected: boolean;
  somePageSelected: boolean;
  onToggleSelectPage: () => void;
  onToggleSelect: (id: number) => void;
  onClearSelection: () => void;
  onViewDetail: (item: any) => void;
  onEdit: (item: any) => void;
  onDeletePrompt: (item: any) => void;
  onPageChange: (updater: (p: number) => number) => void;
  beritaAcaraBadge: (status: string) => React.ReactNode;
}

export function PenyediaTable({
  items,
  loading,
  meta,
  selectedIds,
  allPageSelected,
  somePageSelected,
  onToggleSelectPage,
  onToggleSelect,
  onClearSelection,
  onViewDetail,
  onEdit,
  onDeletePrompt,
  onPageChange,
  beritaAcaraBadge,
}: PenyediaTableProps) {
  const selectAllRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = !allPageSelected && somePageSelected;
    }
  }, [allPageSelected, somePageSelected]);

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
        <h2 className="text-sm font-bold text-slate-800 dark:text-white">Daftar Penyedia Barang & Jasa SMKI</h2>
        <div className="flex items-center gap-3">
          {selectedIds.length > 0 && (
            <button onClick={onClearSelection} className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline">
              {selectedIds.length} dipilih · Hapus pilihan
            </button>
          )}
          <span className="text-xs text-slate-400">Menampilkan {items.length} dari {meta.total} data rekanan</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm table-fixed min-w-[1020px]">
          <colgroup>
            <col className="w-[4%]" /><col className="w-[3%]" /><col className="w-[17%]" />
            <col className="w-[16%]" /><col className="w-[13%]" /><col className="w-[12%]" />
            <col className="w-[12%]" /><col className="w-[12%]" /><col className="w-[11%]" />
          </colgroup>
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
              <th className="text-left align-middle px-4 py-3">
                <input
                  type="checkbox"
                  aria-label="Pilih semua di halaman ini"
                  checked={allPageSelected}
                  ref={selectAllRef}
                  onChange={onToggleSelectPage}
                  disabled={items.length === 0}
                  className="w-4 h-4 accent-emerald-600 cursor-pointer"
                />
              </th>
              <th className="text-left align-middle px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">No</th>
              <th className="text-left align-middle px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Nama Perusahaan</th>
              <th className="text-left align-middle px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Scope Pekerjaan</th>
              <th className="text-left align-middle px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">No. Kontrak</th>
              <th className="text-left align-middle px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">CP / Person</th>
              <th className="text-left align-middle px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Telepon</th>
              <th className="text-left align-middle px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Status BA</th>
              <th className="text-right align-middle px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-12 text-center text-slate-400"><Loader2 size={22} className="animate-spin mx-auto mb-2" />Memuat data penyedia...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-12 text-center text-slate-400"><AlertCircle size={22} className="mx-auto mb-2" />Belum ada data penyedia yang tersedia.</td></tr>
            ) : (
              items.map((item, idx) => (
                <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800/70 last:border-0 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 align-middle">
                    <input type="checkbox" aria-label={`Pilih ${item.nama_perusahaan}`} checked={selectedIds.includes(item.id)} onChange={() => onToggleSelect(item.id)} className="w-4 h-4 accent-emerald-600 cursor-pointer" />
                  </td>
                  <td className="px-4 py-3 align-middle text-slate-500">{(meta.current_page - 1) * meta.per_page + idx + 1}</td>
                  <td className="px-4 py-3 align-middle">
                    <button onClick={() => onViewDetail(item)} className="text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:underline text-left line-clamp-2">{item.nama_perusahaan}</button>
                  </td>
                  <td className="px-4 py-3 align-middle text-sm italic text-slate-600 dark:text-slate-300 line-clamp-2">{item.ruang_lingkup?.nama_ruang_lingkup || "-"}</td>
                  <td className="px-4 py-3 align-middle text-xs text-slate-600 dark:text-slate-300 truncate">{item.no_kontrak || "-"}</td>
                  <td className="px-4 py-3 align-middle text-sm text-slate-700 dark:text-slate-200 truncate">{item.contact_person}</td>
                  <td className="px-4 py-3 align-middle text-xs text-slate-600 dark:text-slate-300 truncate">{item.no_telp}</td>
                  <td className="px-4 py-3 align-middle">{beritaAcaraBadge(item.berita_acara)}</td>
                  <td className="px-4 py-3 align-middle">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => onViewDetail(item)} title="Detail" className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"><Eye size={16} /></button>
                      <button onClick={() => onEdit(item)} title="Edit" className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors"><Pencil size={16} /></button>
                      <button onClick={() => onDeletePrompt(item)} title="Hapus" className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && items.length > 0 && (
        <div className="flex items-center justify-between px-4 py-3.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span>Halaman {meta.current_page} dari {meta.last_page}</span>
          <div className="flex items-center gap-1">
            <button disabled={meta.current_page <= 1} onClick={() => onPageChange((p) => Math.max(1, p - 1))} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"><ChevronLeft size={14} /></button>
            <button disabled={meta.current_page >= meta.last_page} onClick={() => onPageChange((p) => p + 1)} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"><ChevronRight size={14} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
