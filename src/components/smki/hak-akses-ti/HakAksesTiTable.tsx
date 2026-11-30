"use client";

import React from "react";
import {
  FileDown,
  Eye,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  Server,
  KeyRound,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { HakAksesTiItem } from "@/services/api";

interface Props {
  items: HakAksesTiItem[];
  loading: boolean;
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  onPageChange: (page: number) => void;
  onResetFilter: () => void;
  onViewDetail: (id: number) => void;
  onExportSingle: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (item: HakAksesTiItem) => void;
}

const jenisBadge = (nama?: string | null) => {
  const v = (nama || "").toLowerCase();
  if (v.includes("baru"))
    return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800";
  if (v.includes("ubah") || v.includes("perubahan"))
    return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800";
  if (v.includes("hapus") || v.includes("nonaktif"))
    return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800";
  return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800";
};

const sifatBadge = (sifat?: string | null) => {
  if (sifat === "Sementara")
    return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800";
  if (sifat === "Rutin")
    return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800";
  return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800";
};

export function HakAksesTiTable({
  items,
  loading,
  meta,
  onPageChange,
  onResetFilter,
  onViewDetail,
  onExportSingle,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs">
        <span className="inline-flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
          <Server size={14} className="text-emerald-600" /> ARSIP FORMULIR KONTROL AKSES
        </span>
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          Total Data: {meta.total} &nbsp;|&nbsp; Terakhir Sinkron: {new Date().toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200/80 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4 w-12 text-center">NO</th>
              <th className="py-3 px-4">NAMA PEMOHON</th>
              <th className="py-3 px-4">JABATAN</th>
              <th className="py-3 px-4">UNIT KERJA / VENDOR</th>
              <th className="py-3 px-4">PERMOHONAN</th>
              <th className="py-3 px-4">AKSES SISTEM</th>
              <th className="py-3 px-4">SIFAT AKSES</th>
              <th className="py-3 px-4 text-center w-40">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-14 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 size={24} className="animate-spin text-emerald-600" />
                    <span className="text-xs font-medium text-slate-400">Memuat data formulir...</span>
                  </div>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-14 text-center">
                  <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
                    <AlertCircle size={32} className="text-amber-500" />
                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Data tidak ditemukan</span>
                    <p className="text-xs text-slate-400">Tidak ada formulir hak akses yang cocok dengan filter saat ini.</p>
                    <button onClick={onResetFilter} className="mt-1 text-xs font-semibold text-emerald-600 hover:underline">Bersihkan Filter</button>
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item, idx) => {
                const no = (meta.current_page - 1) * meta.per_page + idx + 1;
                const aksesLabel =
                  item.daftar_jenis_akses && item.daftar_jenis_akses.length > 0
                    ? item.daftar_jenis_akses.join(", ")
                    : item.sistem_lainnya || item.nama_sistem || item.sistem_aplikasi?.nama_sistem || "-";

                return (
                  <tr key={item.id_hak_akses} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 text-center font-bold text-slate-400">{no}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800 dark:text-slate-100">{item.nama_pemohon}</div>
                      <div className="text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400">{item.nomor_request}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">{item.jabatan || "-"}</td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">{item.unit_kerja?.nama_unit || item.nama_unit_kerja || "-"}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-[10.5px] font-bold border uppercase ${jenisBadge(item.jenis_permohonan?.nama_jenis || item.nama_jenis_permohonan)}`}>
                        {item.jenis_permohonan?.nama_jenis || item.nama_jenis_permohonan || "-"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                        <KeyRound size={13} className="text-slate-400" />
                        {aksesLabel}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-[10.5px] font-bold border ${sifatBadge(item.sifat_akses)}`}>
                        {item.sifat_akses}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => onViewDetail(item.id_hak_akses!)} className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 border border-blue-200/80 dark:border-blue-800/60" title="Lihat Detail">
                          <Eye size={13} />
                        </button>
                        <button onClick={() => onExportSingle(item.id_hak_akses!)} className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 border border-teal-200/80 dark:border-teal-800/60" title="Unduh Formulir (.docx)">
                          <FileDown size={13} />
                        </button>
                        <button onClick={() => onEdit(item.id_hak_akses!)} className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 hover:bg-amber-100 border border-amber-200/80 dark:border-amber-800/60" title="Ubah Data">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => onDelete(item)} className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 border border-rose-200/80 dark:border-rose-800/60" title="Hapus">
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

      <div className="px-5 py-3.5 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3 text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          Menampilkan {items.length === 0 ? 0 : (meta.current_page - 1) * meta.per_page + 1}–{(meta.current_page - 1) * meta.per_page + items.length} dari {meta.total} data
        </span>
        <div className="flex items-center gap-1.5">
          <button onClick={() => onPageChange(Math.max(1, meta.current_page - 1))} disabled={meta.current_page <= 1} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 font-semibold">
            <ChevronLeft size={13} /> Sebelumnya
          </button>
          {Array.from({ length: meta.last_page }, (_, i) => i + 1).slice(0, 7).map((pg) => (
            <button key={pg} onClick={() => onPageChange(pg)} className={`min-w-[32px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${pg === meta.current_page ? "bg-emerald-600 text-white shadow-sm" : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50"}`}>
              {pg}
            </button>
          ))}
          <button onClick={() => onPageChange(Math.min(meta.last_page, meta.current_page + 1))} disabled={meta.current_page >= meta.last_page} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 font-semibold">
            Selanjutnya <ChevronRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
