"use client";

import React from "react";
import { RotateCcw, Eye, Pencil, Trash2 } from "lucide-react";
import { KomunikasiItem } from "@/services/smki/komunikasiService";

interface KomunikasiTableCardProps {
  title: string;
  emptyMessage: string;
  badgeVariant: "emerald" | "blue";
  items: KomunikasiItem[];
  onReload: () => void;
  onView: (item: KomunikasiItem) => void;
  onEdit: (item: KomunikasiItem) => void;
  onDelete: (item: KomunikasiItem) => void;
}

const BADGE_CLASSES: Record<"emerald" | "blue", string> = {
  emerald:
    "bg-emerald-50 text-[#0f8b58] border border-emerald-100/60 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-400",
  blue:
    "bg-blue-50 text-blue-600 border border-blue-100/60 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400",
};

export default function KomunikasiTableCard({
  title,
  emptyMessage,
  badgeVariant,
  items,
  onReload,
  onView,
  onEdit,
  onDelete,
}: KomunikasiTableCardProps) {
  return (
    <div className="bg-white dark:bg-[#0d1d36] rounded-[20px] p-5 md:p-6 border border-slate-200/60 dark:border-slate-800 shadow-sm flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-[15px] font-bold text-[#0f2540] dark:text-white">
            {title}
          </h2>
          <span className={`px-2.5 py-1 text-[11px] font-bold rounded-lg ${BADGE_CLASSES[badgeVariant]}`}>
            {items.length} Data
          </span>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-slate-500 dark:text-slate-400">
          <span>Menampilkan {items.length} dari {items.length} data</span>
          <button
            onClick={onReload}
            title="Muat Ulang"
            className="p-1 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-[#071733]/50 text-slate-500 dark:text-slate-400 border-y border-slate-200/80 dark:border-slate-800">
              <th className="py-3.5 px-4 w-12 text-center text-[11px] font-bold uppercase tracking-wider">No.</th>
              <th className="py-3.5 px-4 min-w-[200px] text-[11px] font-bold uppercase tracking-wider">Judul Informasi</th>
              <th className="py-3.5 px-4 min-w-[110px] text-[11px] font-bold uppercase tracking-wider">Klasifikasi</th>
              <th className="py-3.5 px-4 min-w-[120px] text-[11px] font-bold uppercase tracking-wider">Pengirim</th>
              <th className="py-3.5 px-4 min-w-[130px] text-[11px] font-bold uppercase tracking-wider">Penerima</th>
              <th className="py-3.5 px-4 min-w-[110px] text-[11px] font-bold uppercase tracking-wider">Frekuensi</th>
              <th className="py-3.5 px-4 min-w-[140px] text-[11px] font-bold uppercase tracking-wider">Metode</th>
              <th className="py-3.5 px-4 w-28 text-center text-[11px] font-bold uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {items.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-[13px] text-slate-400 italic">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              items.map((item, idx) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3.5 px-4 text-center text-slate-400 font-medium">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                    {item.judul}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800">
                      {item.klasifikasi}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-medium">
                    {item.pengirim}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                    {item.penerima}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                    {item.frekuensi}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                    {item.metode}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        title="Lihat Detail"
                        onClick={() => onView(item)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        title="Edit Komunikasi"
                        onClick={() => onEdit(item)}
                        className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        title="Hapus Komunikasi"
                        onClick={() => onDelete(item)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
