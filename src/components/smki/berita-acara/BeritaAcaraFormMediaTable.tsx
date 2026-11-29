"use client";

import React from "react";
import { Pencil, Trash2, Monitor } from "lucide-react";
import { DetailMediaItem } from "@/services/api";

interface BeritaAcaraFormMediaTableProps {
  mediaItems: DetailMediaItem[];
  onOpenEditMedia: (idx: number) => void;
  onDeleteMedia: (idx: number) => void;
}

export function BeritaAcaraFormMediaTable({
  mediaItems,
  onOpenEditMedia,
  onDeleteMedia,
}: BeritaAcaraFormMediaTableProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
              <th className="py-2.5 px-3 w-10 text-center">No.</th>
              <th className="py-2.5 px-3">Nama Perangkat</th>
              <th className="py-2.5 px-3">Spesifikasi</th>
              <th className="py-2.5 px-3">Serial Number</th>
              <th className="py-2.5 px-3 text-center w-20">Jumlah</th>
              <th className="py-2.5 px-3">Keterangan</th>
              <th className="py-2.5 px-3 text-center w-20">Aksi</th>
            </tr>
          </thead>
          {mediaItems.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={7} className="py-12 px-4 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-slate-300 dark:text-slate-600 mb-2">
                      <Monitor size={32} strokeWidth={1.5} />
                    </div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Belum ada data media
                    </p>
                    <p className="text-[11px] text-slate-400 max-w-sm mt-1">
                      Silakan klik tombol &apos;Tambah Media&apos; untuk mulai
                      memasukkan rincian perangkat yang akan dihancurkan.
                    </p>
                  </div>
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {mediaItems.map((m, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 text-center font-medium text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-white">
                    {m.nama_perangkat}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                    {m.spesifikasi || "-"}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    {m.serial_number || "-"}
                  </td>
                  <td className="py-2.5 px-3 text-center font-bold text-slate-800 dark:text-white">
                    {m.jumlah} {m.satuan || "Unit"}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                    {m.keterangan || "-"}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenEditMedia(idx)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="Edit media"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMedia(idx)}
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                        title="Hapus media"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
}
