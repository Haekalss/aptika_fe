"use client";

import React from "react";
import { Pencil, Trash2, ClipboardList } from "lucide-react";
import { DetailMediaItem } from "@/services/api";

interface BeritaAcaraMediaListTableProps {
  mediaItems: DetailMediaItem[];
  editingMediaIndex: number | null;
  onOpenEditMedia: (idx: number) => void;
  onDeleteMedia: (idx: number) => void;
}

export function BeritaAcaraMediaListTable({
  mediaItems,
  editingMediaIndex,
  onOpenEditMedia,
  onDeleteMedia,
}: BeritaAcaraMediaListTableProps) {
  return (
    <div className="pt-1">
      <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mb-3">
        Daftar Media yang Ditambahkan
      </h4>
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        {mediaItems.length === 0 ? (
          <div className="py-10 px-4 flex flex-col items-center justify-center text-center bg-slate-50/50 dark:bg-slate-800/30">
            <div className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 mb-2">
              <ClipboardList size={20} />
            </div>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Belum ada data media yang ditambahkan.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold">
                  <th className="py-2.5 px-3 w-10 text-center">No.</th>
                  <th className="py-2.5 px-3">Nama Media</th>
                  <th className="py-2.5 px-3">Spesifikasi</th>
                  <th className="py-2.5 px-3">Jenis</th>
                  <th className="py-2.5 px-3 text-center w-20">Jumlah</th>
                  <th className="py-2.5 px-3">Keterangan</th>
                  <th className="py-2.5 px-3 text-center w-20">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {mediaItems.map((m, idx) => (
                  <tr
                    key={idx}
                    className={`transition-colors ${
                      editingMediaIndex === idx
                        ? "bg-emerald-50/60 dark:bg-emerald-950/20"
                        : "hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                    }`}
                  >
                    <td className="py-2 px-3 text-center font-medium text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-3 font-bold text-slate-800 dark:text-white">
                      {m.nama_perangkat}
                    </td>
                    <td className="py-2 px-3 text-slate-600 dark:text-slate-300">
                      {m.spesifikasi || "-"}
                    </td>
                    <td className="py-2 px-3 text-slate-600 dark:text-slate-300">
                      {m.jenis_media || "-"}
                    </td>
                    <td className="py-2 px-3 text-center font-bold text-slate-800 dark:text-white">
                      {m.jumlah} {m.satuan || "Unit"}
                    </td>
                    <td className="py-2 px-3 text-slate-600 dark:text-slate-300">
                      {m.keterangan || "-"}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenEditMedia(idx)}
                          className="p-1 rounded text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMedia(idx)}
                          className="p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
