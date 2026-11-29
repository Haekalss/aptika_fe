"use client";

import React from "react";
import { Eye, FileDown, FileText, Loader2, Pencil, Plus, Trash2 } from "lucide-react";

interface BeritaAcaraTableProps {
  items: any[];
  loading: boolean;
  page: number;
  perPage: number;
  formatShortDate: (d: string) => string;
  onOpenCreate: () => void;
  onOpenExport: (item: any) => void;
  onOpenDetail: (item: any) => void;
  onOpenEdit: (item: any) => void;
  onOpenDelete: (item: any) => void;
}

export function BeritaAcaraTable({
  items,
  loading,
  page,
  perPage,
  formatShortDate,
  onOpenCreate,
  onOpenExport,
  onOpenDetail,
  onOpenEdit,
  onOpenDelete,
}: BeritaAcaraTableProps) {
  return (
    <div className="bg-white dark:bg-slate-900/90 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden">
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 size={32} className="animate-spin text-emerald-600" />
          <p className="text-xs font-medium">Memuat data berita acara...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="py-20 px-4 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 shadow-sm">
            <FileText size={32} />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1">Data belum tersedia</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-6 leading-relaxed">
            Belum ada dokumen Berita Acara Penghancuran Media yang tersimpan. Silakan klik tombol di bawah untuk membuat laporan pertama.
          </p>
          <button
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow transition-all"
          >
            <Plus size={15} />
            <span>Tambah Berita Acara Pertama</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                <th className="py-3.5 px-4 w-12 text-center">No.</th>
                <th className="py-3.5 px-4 whitespace-nowrap">No. Dokumen</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Tanggal Form</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Tanggal Pelaksanaan</th>
                <th className="py-3.5 px-4 min-w-[200px]">Alasan</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Pelaksana</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Diketahui</th>
                <th className="py-3.5 px-4 text-center w-36 whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {items.map((item, idx) => {
                const rowNumber = (page - 1) * perPage + (idx + 1);
                return (
                  <tr key={item.id_ba} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 text-center font-medium text-slate-500 dark:text-slate-400">{rowNumber}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {item.nomor_dokumen || `BA-${String(item.id_ba).padStart(3, "0")}/SMKI/2026`}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">{formatShortDate(item.created_at)}</td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">{formatShortDate(item.tanggal_pelaksanaan)}</td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      <p className="line-clamp-2" title={item.alasan_penghancuran}>{item.alasan_penghancuran || "-"}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap">{item.nama_pelaksana_display}</td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap">{item.nama_diketahui_display}</td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <button onClick={() => onOpenExport(item)} title="Unduh Formulir FR-014 (.docx)" className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 transition-colors"><FileDown size={15} /></button>
                        <button onClick={() => onOpenDetail(item)} title="Lihat Detail Berita Acara" className="p-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-600 dark:text-emerald-400 transition-colors"><Eye size={15} /></button>
                        <button onClick={() => onOpenEdit(item)} title="Edit Data Berita Acara" className="p-1.5 rounded-lg border border-blue-200 dark:border-blue-800/80 bg-blue-50/60 dark:bg-blue-950/40 hover:bg-blue-100 text-blue-600 dark:text-blue-400 transition-colors"><Pencil size={15} /></button>
                        <button onClick={() => onOpenDelete(item)} title="Hapus Berita Acara" className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-800/80 bg-rose-50/60 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-400 transition-colors"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
