"use client";

import React from "react";
import { FileText, Eye, Trash2, Loader2 } from "lucide-react";
import { SmkiNotulenData } from "@/services/api";

interface NotulenTableProps {
  notulens: SmkiNotulenData[];
  loading: boolean;
  currentPage: number;
  perPage: number;
  formatDate: (dateStr: string) => string;
  onViewDetail: (id: number | string) => void;
  onDelete: (item: SmkiNotulenData) => void;
}

export function NotulenTable({
  notulens,
  loading,
  currentPage,
  perPage,
  formatDate,
  onViewDetail,
  onDelete,
}: NotulenTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-slate-50/75 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold uppercase tracking-wider">
            <th className="py-3 px-4 w-12 text-center">NO</th>
            <th className="py-3 px-4">JUDUL RAPAT</th>
            <th className="py-3 px-4">TANGGAL PELAKSANAAN</th>
            <th className="py-3 px-4">NOTULIS</th>
            <th className="py-3 px-4 text-center">PESERTA</th>
            <th className="py-3 px-4 text-center">AKSI</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {loading ? (
            <tr>
              <td colSpan={6} className="py-12 text-center text-slate-400">
                <Loader2 size={24} className="animate-spin mx-auto mb-2 text-emerald-500" />
                <span>Memuat data notulen...</span>
              </td>
            </tr>
          ) : notulens.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-12 text-center text-slate-400">
                <FileText size={32} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                <span>Belum ada data notulen rapat.</span>
              </td>
            </tr>
          ) : (
            notulens.map((item, index) => {
              const rowNumber = (currentPage - 1) * perPage + index + 1;
              const totalPeserta = item.pesertas ? item.pesertas.length : 0;

              return (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-4 text-center text-slate-500 font-medium">{rowNumber}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-800 dark:text-white">
                      {item.judul_rapat}
                    </div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono mt-0.5 flex items-center gap-1.5">
                      <span>{item.nomor_notulen}</span>
                      <span className="text-slate-300 dark:text-slate-700">•</span>
                      <span className="text-slate-500">{item.tempat}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                    {formatDate(item.tanggal)}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 font-medium">
                    {item.notulis}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {totalPeserta} orang
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => item.id && onViewDetail(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-lg transition-colors"
                      >
                        <Eye size={13} />
                        <span>Lihat Detail</span>
                      </button>
                      <button
                        onClick={() => onDelete(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-lg transition-colors"
                      >
                        <Trash2 size={13} />
                        <span>Hapus</span>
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
  );
}
