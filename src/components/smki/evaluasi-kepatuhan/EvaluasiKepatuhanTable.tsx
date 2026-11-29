"use client";

import React from "react";
import { AlertCircle, ChevronLeft, ChevronRight, Eye, FileDown, Loader2, Pencil, Trash2 } from "lucide-react";

interface EvaluasiKepatuhanTableProps {
  items: any[];
  loading: boolean;
  search: string;
  status: string;
  meta: { current_page: number; last_page: number; per_page: number };
  thClass: string;
  kode: (id: number) => string;
  formatTanggalIndo: (d: string) => string;
  onOpenDetail: (item: any) => void;
  onOpenEdit: (item: any) => void;
  onExport: (item: any) => void;
  onDelete: (item: any) => void;
  onPageChange: (updater: (p: number) => number) => void;
}

export function EvaluasiKepatuhanTable({
  items,
  loading,
  search,
  status,
  meta,
  thClass,
  kode,
  formatTanggalIndo,
  onOpenDetail,
  onOpenEdit,
  onExport,
  onDelete,
  onPageChange,
}: EvaluasiKepatuhanTableProps) {
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm table-fixed min-w-[1000px]">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
              <th className={thClass}>No</th><th className={thClass}>Kode</th><th className={thClass}>Tanggal Evaluasi</th>
              <th className={thClass}>Penandatangan</th><th className={thClass}>Ditandatangani di</th><th className={thClass}>Dokumen</th><th className={thClass}>Ringkasan Status</th>
              <th className={`${thClass} text-right`}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-slate-400"><Loader2 size={22} className="animate-spin mx-auto mb-2" />Memuat data evaluasi...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-slate-400"><AlertCircle size={22} className="mx-auto mb-2" />{search || status ? "Data tidak ditemukan." : "Belum ada data evaluasi kepatuhan yang tersedia."}</td></tr>
            ) : (
              items.map((item, idx) => (
                <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800/70 last:border-0 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 align-middle text-slate-500">{(meta.current_page - 1) * meta.per_page + idx + 1}</td>
                  <td className="px-4 py-3 align-middle">
                    <button onClick={() => onOpenDetail(item)} className="text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap">{kode(item.id)}</button>
                  </td>
                  <td className="px-4 py-3 align-middle text-sm text-slate-700 dark:text-slate-200 whitespace-nowrap">{formatTanggalIndo(item.tanggal_evaluasi)}</td>
                  <td className="px-4 py-3 align-middle text-sm text-slate-700 dark:text-slate-200">
                    <span className="block truncate max-w-[160px]" title={item.nama_penandatangan || undefined}>{item.nama_penandatangan || "-"}</span>
                    {item.nip_penandatangan && <span className="block text-[11px] text-slate-400">NIP. {item.nip_penandatangan}</span>}
                  </td>
                  <td className="px-4 py-3 align-middle text-sm text-slate-600 dark:text-slate-300 truncate">{item.ditandatangani_di || "-"}</td>
                  <td className="px-4 py-3 align-middle text-sm text-slate-700 dark:text-slate-200 whitespace-nowrap">{item.total_dokumen ?? 0} dokumen</td>
                  <td className="px-4 py-3 align-middle">
                    <div className="flex items-center gap-1.5 flex-nowrap">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300">{item.patuh_count ?? 0} Patuh</span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap bg-red-50 text-red-600 border-red-200/70 dark:bg-red-950/50 dark:text-red-300">{item.tidak_patuh_count ?? 0} Tidak</span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300">{item.dalam_proses_count ?? 0} Proses</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <div className="flex items-center justify-end gap-0.5 flex-nowrap">
                      <button onClick={() => onOpenDetail(item)} title="Detail" className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"><Eye size={16} /></button>
                      <button onClick={() => onOpenEdit(item)} title="Edit" className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors"><Pencil size={16} /></button>
                      <button onClick={() => onExport(item)} title="Export FR-044" className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"><FileDown size={16} /></button>
                      <button onClick={() => onDelete(item)} title="Hapus" className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"><Trash2 size={16} /></button>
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
    </>
  );
}
