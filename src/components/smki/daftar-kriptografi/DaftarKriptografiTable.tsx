"use client";

import React from "react";
import { AlertCircle, Eye, Printer, Pencil, Trash2, RefreshCw } from "lucide-react";
import { SmkiDaftarKriptografi } from "@/services/api";
import { formatTanggalCetak, renderStatusBadge } from "./daftarKriptografiUtils";

interface Props {
  items: SmkiDaftarKriptografi[];
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onRefresh: () => void;
  onResetFilter: () => void;
  onPageChange: (page: number) => void;
  onOpenDetail: (item: SmkiDaftarKriptografi) => void;
  onOpenPrint: (item: SmkiDaftarKriptografi) => void;
  onOpenEdit: (item: SmkiDaftarKriptografi) => void;
  onOpenDelete: (item: SmkiDaftarKriptografi) => void;
}

export default function DaftarKriptografiTable({
  items,
  isLoading,
  currentPage,
  totalPages,
  totalItems,
  onRefresh,
  onResetFilter,
  onPageChange,
  onOpenDetail,
  onOpenPrint,
  onOpenEdit,
  onOpenDelete,
}: Props) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
      <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700 dark:text-slate-200">Daftar Kriptografi SMKI</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
            {totalItems} Data
          </span>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          title="Refresh Data"
        >
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200/80 dark:border-slate-800 text-[11px]">
            <tr>
              <th className="py-3 px-4 w-12 text-center">NO</th>
              <th className="py-3 px-4">NO. DOKUMEN &amp; VERSI</th>
              <th className="py-3 px-4">KATEGORI</th>
              <th className="py-3 px-4">DISUSUN / DIPERIKSA</th>
              <th className="py-3 px-4 text-center">JUMLAH ITEM</th>
              <th className="py-3 px-4">TERAKHIR UPDATE</th>
              <th className="py-3 px-4 text-center">STATUS</th>
              <th className="py-3 px-4 text-center w-36">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {isLoading && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <RefreshCw size={24} className="animate-spin text-violet-600 mx-auto mb-2" />
                  <span className="font-medium text-xs">Memuat daftar kriptografi...</span>
                </td>
              </tr>
            )}
            {!isLoading && items.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <AlertCircle size={32} className="text-amber-500 mx-auto mb-2" />
                  <p className="font-bold text-sm text-slate-700 dark:text-slate-200">Data Tidak Ditemukan</p>
                  <button type="button" onClick={onResetFilter} className="mt-2 text-xs font-semibold text-violet-600 hover:underline">
                    Bersihkan Filter
                  </button>
                </td>
              </tr>
            )}
            {!isLoading &&
              items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 text-center">
                    <span className="w-7 h-7 rounded-full bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 inline-flex items-center justify-center text-xs font-black">
                      {(currentPage - 1) * 10 + idx + 1}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-mono font-bold text-slate-800 dark:text-white">{item.no_dokumen}</div>
                    <div className="text-[11px] text-slate-400">Versi {item.versi || "1.0"}</div>
                  </td>
                  <td className="py-3.5 px-4">{item.kategori_dokumen || "Internal"}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-700 dark:text-slate-200">{item.disusun_oleh || "-"}</div>
                    <div className="text-[11px] text-slate-400">Diperiksa: {item.diperiksa_oleh || "-"}</div>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold">{item.items_count ?? item.items?.length ?? 0}</td>
                  <td className="py-3.5 px-4">{formatTanggalCetak(item.terakhir_update)}</td>
                  <td className="py-3.5 px-4 text-center">{renderStatusBadge(item.status)}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-center gap-1">
                      <button type="button" onClick={() => onOpenDetail(item)} title="Detail" className="p-1.5 rounded-lg text-slate-500 hover:text-violet-600 hover:bg-violet-50">
                        <Eye size={14} />
                      </button>
                      <button type="button" onClick={() => onOpenPrint(item)} title="Cetak & Ekspor Excel" className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50">
                        <Printer size={14} />
                      </button>
                      <button type="button" onClick={() => onOpenEdit(item)} title="Edit" className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50">
                        <Pencil size={14} />
                      </button>
                      <button type="button" onClick={() => onOpenDelete(item)} title="Hapus" className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-500">Halaman {currentPage} dari {totalPages}</span>
          <div className="flex gap-1.5">
            <button type="button" disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-semibold">
              Sebelumnya
            </button>
            <button type="button" disabled={currentPage >= totalPages} onClick={() => onPageChange(currentPage + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-semibold">
              Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
