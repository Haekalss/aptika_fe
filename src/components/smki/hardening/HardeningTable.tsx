"use client";

import React from "react";
import {
  AlertCircle,
  Eye,
  Printer,
  Pencil,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { SmkiFormulirHardening } from "@/services/api";
import { renderStatusBadge } from "@/components/smki/hardening/hardeningHelpers";

interface Props {
  items: SmkiFormulirHardening[];
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onRefresh: () => void;
  onResetFilter: () => void;
  onPageChange: (page: number) => void;
  onOpenDetail: (item: SmkiFormulirHardening) => void;
  onOpenPrint: (item: SmkiFormulirHardening) => void;
  onOpenEdit: (item: SmkiFormulirHardening) => void;
  onOpenDelete: (item: SmkiFormulirHardening) => void;
}

export default function HardeningTable({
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
      {/* Table Header Info */}
      <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700 dark:text-slate-200">
            Daftar Formulir Hardening Pengecekan Aset SMKI
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {totalItems} Data
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-500 dark:text-slate-400 font-medium">
            Menampilkan {items.length} dari {totalItems} data formulir
          </span>
          <button
            onClick={onRefresh}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Table Element */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200/80 dark:border-slate-800 text-[11px]">
            <tr>
              <th className="py-3 px-4 w-12 text-center">NO</th>
              <th className="py-3 px-4 min-w-[200px]">NO. DOKUMEN</th>
              <th className="py-3 px-4 min-w-[130px]">JENIS ASET</th>
              <th className="py-3 px-4 min-w-[180px]">MEREK / TIPE</th>
              <th className="py-3 px-4 min-w-[130px]">TANGGAL CHECK</th>
              <th className="py-3 px-4 text-center w-28">STATUS</th>
              <th className="py-3 px-4 text-center w-36">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <RefreshCw
                      size={24}
                      className="animate-spin text-emerald-600"
                    />
                    <span className="font-medium text-xs">
                      Memuat data formulir hardening...
                    </span>
                  </div>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                    <AlertCircle size={32} className="text-amber-500 mb-1" />
                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">
                      Data Formulir Tidak Ditemukan
                    </span>
                    <p className="text-xs text-slate-400 text-center">
                      Tidak ada data formulir hardening yang cocok dengan filter
                      atau kata kunci saat ini.
                    </p>
                    <button
                      type="button"
                      onClick={onResetFilter}
                      className="mt-2 text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                    >
                      Bersihkan Filter
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item, idx) => {
                const rowNumber = (currentPage - 1) * 10 + (idx + 1);
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-center align-middle">
                      <div className="flex justify-center">
                        <span className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-xs font-black">
                          {rowNumber}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800 dark:text-slate-100 font-mono text-xs leading-tight">
                        {item.no_dokumen}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                        {item.nomor_aset
                          ? `Aset: ${item.nomor_aset}`
                          : "FR-047 Standard"}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-md uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800">
                        {item.jenis_aset || "Laptop/PC"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.merek_tipe || "-"}
                      </div>
                      <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                        {item.lokasi || "Diskominfo Jawa Barat"}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap font-medium">
                      {item.tanggal_check || "-"}
                    </td>

                    <td className="py-3.5 px-4 text-center align-middle">
                      {renderStatusBadge(item.status)}
                    </td>

                    <td className="py-3.5 px-4 text-center align-middle">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          id={`btn-detail-${item.id}`}
                          type="button"
                          onClick={() => onOpenDetail(item)}
                          title="Lihat Detail Formulir"
                          className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900 border border-teal-200/80 dark:border-teal-800/60 transition-all cursor-pointer"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          id={`btn-print-${item.id}`}
                          type="button"
                          onClick={() => onOpenPrint(item)}
                          title="Cetak & Ekspor Dokumen"
                          className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-200/80 dark:border-emerald-800/60 transition-all cursor-pointer"
                        >
                          <Printer size={13} />
                        </button>
                        <button
                          id={`btn-edit-${item.id}`}
                          type="button"
                          onClick={() => onOpenEdit(item)}
                          title="Ubah Data Formulir"
                          className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900 border border-blue-200/80 dark:border-blue-800/60 transition-all cursor-pointer"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          id={`btn-delete-${item.id}`}
                          type="button"
                          onClick={() => onOpenDelete(item)}
                          title="Hapus Formulir"
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900 border border-rose-200/80 dark:border-rose-800/60 transition-all cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Halaman {currentPage} dari {totalPages} (Menampilkan{" "}
            {(currentPage - 1) * 10 + 1} –{" "}
            {Math.min(currentPage * 10, totalItems)} dari {totalItems} data)
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Sebelumnya
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                onClick={() => onPageChange(pg)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  currentPage === pg
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-500/20"
                    : "border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {pg}
              </button>
            ))}
            <button
              onClick={() =>
                onPageChange(Math.min(currentPage + 1, totalPages))
              }
              disabled={currentPage >= totalPages}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
