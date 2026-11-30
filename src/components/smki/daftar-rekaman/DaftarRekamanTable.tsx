"use client";

import React from "react";
import {
  FileText,
  Loader2,
  ShieldCheck,
  Clock,
  Users,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { DaftarRekamanItem } from "@/services/smki/daftarRekamanService";

interface DaftarRekamanTableProps {
  loading: boolean;
  items: DaftarRekamanItem[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  getKlasifikasiBadgeClass: (name?: string) => string;
  onEdit: (item: DaftarRekamanItem) => void;
  onDeletePrompt: (item: DaftarRekamanItem) => void;
}

export default function DaftarRekamanTable({
  loading,
  items,
  meta,
  page,
  setPage,
  getKlasifikasiBadgeClass,
  onEdit,
  onDeletePrompt,
}: DaftarRekamanTableProps) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 size={32} className="animate-spin mb-3 text-emerald-600" />
          <p className="text-xs font-semibold">Memuat data rekaman SMKI...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-4">
            <FileText size={28} />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Belum ada data rekaman
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            Tidak ditemukan data rekaman yang sesuai dengan filter. Silakan tambahkan data baru atau atur ulang pencarian.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wider">
                <th className="py-3.5 px-4 w-14 text-center">No</th>
                <th className="py-3.5 px-4">Judul Rekaman</th>
                <th className="py-3.5 px-4">Klasifikasi</th>
                <th className="py-3.5 px-4">Retensi</th>
                <th className="py-3.5 px-4">Pemilik</th>
                <th className="py-3.5 px-4 text-center w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {items.map((item, index) => {
                const rowNo = (meta.current_page - 1) * meta.per_page + index + 1;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-center font-bold text-slate-400">
                      {rowNo}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                          <FileText size={16} />
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white block">
                            {item.judul}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            ID: #{item.id}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${getKlasifikasiBadgeClass(
                          item.klasifikasi?.nama_klasifikasi
                        )}`}
                      >
                        <ShieldCheck size={12} />
                        <span>{item.klasifikasi?.nama_klasifikasi || "-"}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <Clock size={13} className="text-slate-400" />
                        <span>{item.retensi?.nama_retensi || "-"}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <Users size={13} className="text-slate-400" />
                        <span>{item.pemilik?.nama_pemilik || "-"}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onEdit(item)}
                          className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 transition-colors"
                          title="Edit Data Rekaman"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => onDeletePrompt(item)}
                          className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors"
                          title="Hapus Data Rekaman"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      {meta.last_page > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <span className="text-xs text-slate-500 font-medium">
            Menampilkan {items.length} dari {meta.total} data rekaman
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 px-2">
              Halaman {meta.current_page} dari {meta.last_page}
            </span>
            <button
              disabled={page === meta.last_page}
              onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
