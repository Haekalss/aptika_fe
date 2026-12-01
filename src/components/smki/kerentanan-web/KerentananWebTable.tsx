"use client";

import React from "react";
import { AlertCircle, Eye, Printer, Pencil, Trash2, RefreshCw } from "lucide-react";
import { SmkiKerentananWeb } from "@/services/api";
import { formatTanggalCetak, renderStatusBadge } from "./kerentananWebUtils";

interface Props {
  items: SmkiKerentananWeb[];
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onRefresh: () => void;
  onResetFilter: () => void;
  onPageChange: (page: number) => void;
  onOpenDetail: (item: SmkiKerentananWeb) => void;
  onOpenPrint: (item: SmkiKerentananWeb) => void;
  onOpenEdit: (item: SmkiKerentananWeb) => void;
  onOpenDelete: (item: SmkiKerentananWeb) => void;
}

export default function KerentananWebTable({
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
      <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700 dark:text-slate-200">
            Daftar Checklist Penilaian Kerentanan Aplikasi Web
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
            {totalItems} Data
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-500 dark:text-slate-400 font-medium">
            Menampilkan {items.length} dari {totalItems} formulir
          </span>
          <button
            type="button"
            onClick={onRefresh}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200/80 dark:border-slate-800 text-[11px]">
            <tr>
              <th className="py-3 px-4 w-12 text-center">NO</th>
              <th className="py-3 px-4 min-w-[160px]">NO. DOKUMEN</th>
              <th className="py-3 px-4 min-w-[200px]">NAMA APLIKASI &amp; INSTANSI</th>
              <th className="py-3 px-4 min-w-[150px]">PIC / JABATAN</th>
              <th className="py-3 px-4 min-w-[120px]">KEPATUHAN</th>
              <th className="py-3 px-4 min-w-[120px]">TANGGAL</th>
              <th className="py-3 px-4 text-center w-28">STATUS</th>
              <th className="py-3 px-4 text-center w-36">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {isLoading && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <RefreshCw size={24} className="animate-spin text-violet-600" />
                    <span className="font-medium text-xs">Memuat data checklist kerentanan web...</span>
                  </div>
                </td>
              </tr>
            )}
            {!isLoading && items.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                    <AlertCircle size={32} className="text-amber-500 mb-1" />
                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">
                      Data Penilaian Tidak Ditemukan
                    </span>
                    <p className="text-xs text-slate-400 text-center">
                      Belum ada checklist kerentanan web atau tidak ada data yang cocok dengan filter saat ini.
                    </p>
                    <button
                      type="button"
                      onClick={onResetFilter}
                      className="mt-2 text-xs font-semibold text-violet-600 hover:underline cursor-pointer"
                    >
                      Bersihkan Filter
                    </button>
                  </div>
                </td>
              </tr>
            )}
            {!isLoading &&
              items.map((item, idx) => {
                const rowNumber = (currentPage - 1) * 10 + (idx + 1);
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 text-center">
                      <span className="w-7 h-7 rounded-full bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 inline-flex items-center justify-center text-xs font-black">
                        {rowNumber}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-100">
                      {item.no_dokumen}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800 dark:text-white">{item.nama_aplikasi}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[260px]">
                        {item.nama_instansi || "-"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-700 dark:text-slate-200">{item.pic || "-"}</div>
                      <div className="text-[11px] text-slate-400">{item.jabatan || "-"}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-800 dark:text-white">{item.compliance_rate ?? 0}%</div>
                      <div className="text-[10px] text-slate-400">
                        {item.items_done} Done · {item.items_not_done} Not · {item.items_na} N/A
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {formatTanggalCetak(item.tanggal_penilaian)}
                    </td>
                    <td className="py-3.5 px-4 text-center">{renderStatusBadge(item.status)}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(item)}
                          title="Lihat Detail"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/50 transition-colors"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPrint(item)}
                          title="Cetak & Ekspor DOCX"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                        >
                          <Printer size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenEdit(item)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenDelete(item)}
                          title="Hapus"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-500">Halaman {currentPage} dari {totalPages}</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-semibold"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-semibold"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
