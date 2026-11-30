"use client";

import React from "react";
import { Eye, Pencil, Trash2, Loader2, AlertCircle } from "lucide-react";
import type { DaftarAsetTiItem } from "@/services/api";

export interface AssetPaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

const CATEGORY_BADGE_RULES: Array<{ keywords: string[]; cls: string }> = [
  {
    keywords: ["PC", "MONITOR"],
    cls: "bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800",
  },
  {
    keywords: ["LAPTOP", "NOTE"],
    cls: "bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800",
  },
  {
    keywords: ["NETWORK", "ROUTER", "SWITCH"],
    cls: "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800",
  },
  {
    keywords: ["POWER", "UPS"],
    cls: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700",
  },
  {
    keywords: ["SCANNER", "CAM"],
    cls: "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800",
  },
  {
    keywords: ["PRINTER"],
    cls: "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700",
  },
];

export function getCategoryBadgeClass(kategoriName?: string): string {
  const kat = (kategoriName || "").toUpperCase();
  const match = CATEGORY_BADGE_RULES.find((rule) =>
    rule.keywords.some((kw) => kat.includes(kw))
  );
  return (
    match?.cls ||
    "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
  );
}

interface AssetDataTableProps {
  items: DaftarAsetTiItem[];
  meta: AssetPaginationMeta;
  loading: boolean;
  onResetFilter: () => void;
  onOpenDetail: (item: DaftarAsetTiItem) => void;
  onOpenEdit: (item: DaftarAsetTiItem) => void;
  onOpenDelete: (item: DaftarAsetTiItem) => void;
  onPageChange: (page: number) => void;
}

export function AssetDataTable({
  items,
  meta,
  loading,
  onResetFilter,
  onOpenDetail,
  onOpenEdit,
  onOpenDelete,
  onPageChange,
}: AssetDataTableProps) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
      <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs">
        <span className="font-bold text-slate-700 dark:text-slate-200">
          Daftar Aset Teknologi Informasi SMKI
        </span>
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          Menampilkan {items.length} dari {meta.total} data inventaris
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200/80 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4 w-12 text-center">NO</th>
              <th className="py-3 px-4 min-w-[240px]">NAMA ASET</th>
              <th className="py-3 px-4 min-w-[130px]">KATEGORI</th>
              <th className="py-3 px-4 min-w-[190px]">MEREK / TIPE</th>
              <th className="py-3 px-4 min-w-[140px]">PENYEDIA</th>
              <th className="py-3 px-4 min-w-[170px]">LOKASI</th>
              <th className="py-3 px-4 min-w-[160px]">PENANGGUNG JAWAB</th>
              <th className="py-3 px-4 text-center w-20">DETAIL</th>
              <th className="py-3 px-4 text-center w-24">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {loading ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2 size={24} className="animate-spin text-emerald-600" />
                    <span className="font-medium text-xs">Memuat data inventaris aset...</span>
                  </div>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                    <AlertCircle size={32} className="text-amber-500 mb-1" />
                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">
                      Data Aset Tidak Ditemukan
                    </span>
                    <p className="text-xs text-slate-400 text-center">
                      Tidak ada data aset yang cocok dengan filter atau kata kunci saat ini.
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
                const rowNumber = (meta.current_page - 1) * meta.per_page + (idx + 1);
                const kategoriName = item.kategori?.nama_kategori || "PC/Monitor";
                const merekName = item.merek?.nama_merek || "-";
                const tipeName = item.tipe?.nama_tipe || "";
                const penyediaName = item.penyedia?.nama_penyedia || "-";
                const pjName = item.penanggung_jawab?.nama_pj || "-";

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
                      <div className="font-bold text-slate-800 dark:text-slate-100 text-xs leading-tight">
                        {item.nama_aset}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-0.5">
                        {item.kode || "-"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-md uppercase tracking-wider ${getCategoryBadgeClass(
                          kategoriName
                        )}`}
                      >
                        {kategoriName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {merekName}
                      </div>
                      {tipeName && (
                        <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                          {tipeName}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-medium">
                      {penyediaName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      {item.lokasi || "-"}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {pjName}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(item)}
                        title="Lihat Detail Aset"
                        className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900 border border-teal-200/80 dark:border-teal-800/60 transition-all cursor-pointer"
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(item)}
                          title="Ubah Data Aset"
                          className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900 border border-blue-200/80 dark:border-blue-800/60 transition-all cursor-pointer"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenDelete(item)}
                          title="Hapus Aset"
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

      <div className="px-5 py-3.5 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          Halaman {meta.current_page} dari {meta.last_page || 1}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, meta.current_page - 1))}
            disabled={meta.current_page <= 1 || loading}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 font-semibold cursor-pointer disabled:cursor-not-allowed"
          >
            Sebelumnya
          </button>
          {meta.last_page > 1 &&
            Array.from({ length: meta.last_page }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => onPageChange(pg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  pg === meta.current_page
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                }`}
              >
                {pg}
              </button>
            ))}
          <button
            type="button"
            onClick={() => onPageChange(Math.min(meta.last_page, meta.current_page + 1))}
            disabled={meta.current_page >= meta.last_page || loading}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 font-semibold cursor-pointer disabled:cursor-not-allowed"
          >
            Selanjutnya
          </button>
        </div>
      </div>
    </div>
  );
}
