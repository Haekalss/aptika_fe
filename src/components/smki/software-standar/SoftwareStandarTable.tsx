"use client";

import React from "react";
import {
  Plus, Pencil, Trash2, Key, Globe, Cpu, Loader2, AlertCircle, FileDown,
} from "lucide-react";
import { SmkiSoftwareItem } from "@/services/api";

function getKategoriBadge(kategoriName?: string) {
  const val = (kategoriName || "").toLowerCase();
  if (val.includes("lisensi")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/80 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800">
        <Key size={12} className="text-blue-600 dark:text-blue-400" />
        <span>Lisensi</span>
      </span>
    );
  }
  if (val.includes("open source")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
        <Globe size={12} className="text-emerald-600 dark:text-emerald-400" />
        <span>Open Source</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200/80 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800">
      <Cpu size={12} className="text-purple-600 dark:text-purple-400" />
      <span>In House</span>
    </span>
  );
}

interface Props {
  items: SmkiSoftwareItem[];
  groups: { nomor: number | null; items: SmkiSoftwareItem[] }[];
  loading: boolean;
  meta: { current_page: number; last_page: number; total: number };
  setPage: React.Dispatch<React.SetStateAction<number>>;
  downloadingItemId: number | null;
  onResetFilter: () => void;
  onOpenAddToGroup: (nomorKelompok: number, item: SmkiSoftwareItem) => void;
  onOpenExportSingle: (itemId: number) => void;
  onOpenEdit: (item: SmkiSoftwareItem) => void;
  onOpenDelete: (item: SmkiSoftwareItem) => void;
}

export function SoftwareStandarTable({
  items, groups, loading, meta, setPage, downloadingItemId,
  onResetFilter, onOpenAddToGroup, onOpenExportSingle, onOpenEdit, onOpenDelete,
}: Props) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
      <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs">
        <span className="font-bold text-slate-700 dark:text-slate-200">Daftar Software Standar SMKI</span>
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          Menampilkan {items.length} dari {meta.total} data inventaris
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200/80 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4 w-12 text-center">NO</th>
              <th className="py-3 px-4">NAMA SOFTWARE</th>
              <th className="py-3 px-4">TIPE SOFTWARE</th>
              <th className="py-3 px-4">VERSI</th>
              <th className="py-3 px-4">PENYEDIA BARANG / VENDOR</th>
              <th className="py-3 px-4">KATEGORI</th>
              <th className="py-3 px-4 text-center w-40">AKSI &amp; EXPORT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2 size={24} className="animate-spin text-emerald-600" />
                    <span className="font-medium text-xs">Memuat data software standar...</span>
                  </div>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                    <AlertCircle size={32} className="text-amber-500 mb-1" />
                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Data Software Tidak Ditemukan</span>
                    <p className="text-xs text-slate-400">
                      Tidak ada software standar yang cocok dengan filter atau kata kunci saat ini.
                    </p>
                    <button onClick={onResetFilter} className="mt-2 text-xs font-semibold text-emerald-600 hover:underline">
                      Bersihkan Filter
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              groups.flatMap((group, gIdx) => {
                const displayNo = group.nomor ?? gIdx + 1;
                return group.items.map((item, subIdx) => {
                  const isFirst = subIdx === 0;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                        isFirst && gIdx > 0 ? "border-t-2 border-emerald-100 dark:border-emerald-900/50" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4 text-center font-bold text-slate-500 align-top">
                        {isFirst ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-xs font-black">
                              {displayNo}
                            </span>
                            {group.items.length > 1 && (
                              <span className="text-[9px] text-slate-400 font-medium">({group.items.length} versi)</span>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            <div className="w-0.5 h-5 bg-emerald-200 dark:bg-emerald-800/60 rounded-full" />
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className={`font-bold text-slate-800 dark:text-slate-100 text-xs ${!isFirst ? "text-slate-500 dark:text-slate-400" : ""}`}>
                          {item.nama_software}
                        </div>
                        {item.keterangan && (
                          <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{item.keterangan}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                        {item.tipe_software?.nama_tipe_software || "-"}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px]">
                          {item.versi || "-"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-medium">
                        {item.penyedia_barang?.nama_penyedia_barang || "-"}
                      </td>
                      <td className="py-3.5 px-4">{getKategoriBadge(item.kategori?.nama_kategori)}</td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {isFirst && (
                            <button
                              onClick={() => onOpenAddToGroup(displayNo as number, item)}
                              className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-200/80 dark:border-emerald-800/60 transition-all cursor-pointer"
                              title="Tambah baris software ke kelompok nomor ini"
                            >
                              <Plus size={13} />
                            </button>
                          )}
                          <button
                            onClick={() => onOpenExportSingle(item.id)}
                            disabled={downloadingItemId === item.id}
                            className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900 border border-teal-200/80 dark:border-teal-800/60 transition-all cursor-pointer"
                            title="Ekspor item ini ke Dokumen Template FR-017 (.docx)"
                          >
                            {downloadingItemId === item.id ? <Loader2 size={13} className="animate-spin" /> : <FileDown size={13} />}
                          </button>
                          <button
                            onClick={() => onOpenEdit(item)}
                            className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900 border border-blue-200/80 dark:border-blue-800/60 transition-all cursor-pointer"
                            title="Ubah Data Software"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            onClick={() => onOpenDelete(item)}
                            className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900 border border-rose-200/80 dark:border-rose-800/60 transition-all cursor-pointer"
                            title="Hapus Software dari Standar"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                });
              })
            )}
          </tbody>
        </table>
      </div>

      {meta.last_page > 1 && (
        <div className="px-5 py-3.5 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">
            Halaman {meta.current_page} dari {meta.last_page}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={meta.current_page <= 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 font-semibold"
            >
              Sebelumnya
            </button>
            {Array.from({ length: meta.last_page }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                onClick={() => setPage(pg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  pg === meta.current_page
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                }`}
              >
                {pg}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
              disabled={meta.current_page >= meta.last_page}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 font-semibold"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
