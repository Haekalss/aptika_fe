"use client";

import React from "react";
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileDown,
  FileText,
  Info,
  Loader2,
  Pencil,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import {
  formatRentangJam,
  formatRupiah,
  formatTanggalPendek,
  type PerubahanIt,
  type PerubahanItListMeta,
} from "@/services/smki/perubahanIt";
import { RisikoBadge, StatusBadge } from "./PerubahanItBadges";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1";
const th = "px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400";
const card = "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/90";

interface Props {
  items: PerubahanIt[];
  meta: PerubahanItListMeta;
  loading: boolean;
  error: string | null;
  hasFilter: boolean;
  expanded: number | null;
  printingId: number | null;
  perPage: number;
  onToggleExpand: (id: number) => void;
  onResetFilter: () => void;
  onRetry: () => void;
  onCreate: () => void;
  onDetail: (item: PerubahanIt) => void;
  onCetakDocx: (item: PerubahanIt) => void;
  onEdit: (item: PerubahanIt) => void;
  onDelete: (item: PerubahanIt) => void;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

export function PerubahanItTable({
  items,
  meta,
  loading,
  error,
  hasFilter,
  expanded,
  printingId,
  perPage,
  onToggleExpand,
  onResetFilter,
  onRetry,
  onCreate,
  onDetail,
  onCetakDocx,
  onEdit,
  onDelete,
  onPageChange,
  onPerPageChange,
}: Props) {
  const start = meta.total === 0 ? 0 : (meta.current_page - 1) * meta.per_page + 1;
  const end = (meta.current_page - 1) * meta.per_page + items.length;

  return (
    <div className={`overflow-hidden ${card}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <h2 className="text-sm font-extrabold text-slate-800 dark:text-white">Daftar Permintaan Perubahan TI</h2>
        <div className="flex items-center gap-3">
          {hasFilter && (
            <button
              type="button"
              onClick={onResetFilter}
              className={`inline-flex items-center gap-1 rounded-md text-[11px] font-bold text-emerald-700 hover:underline dark:text-emerald-400 ${focus}`}
            >
              <RotateCcw size={12} aria-hidden="true" /> Reset filter
            </button>
          )}
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Menampilkan {items.length} Data dari {meta.total} Data
          </span>
        </div>
      </div>

      <div className="overflow-x-auto" aria-busy={loading}>
        <table className="w-full min-w-[1040px] text-left text-xs text-slate-700 dark:text-slate-300">
          <thead className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40">
            <tr>
              <th className={`${th} pl-14`}>Permintaan Perubahan</th>
              <th className={th}>Pemohon</th>
              <th className={th}>Risiko</th>
              <th className={th}>Estimasi Biaya</th>
              <th className={th}>Waktu Perubahan</th>
              <th className={th}>Status</th>
              <th className={`${th} text-center`}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading && items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-14 text-center" role="status">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 size={24} className="animate-spin text-emerald-600" aria-hidden="true" />
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Memuat data perubahan TI...</span>
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={7} className="py-14 text-center" role="alert">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <AlertCircle size={30} className="text-rose-600" aria-hidden="true" />
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Data gagal dimuat</span>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{error}</p>
                    <button type="button" onClick={onRetry} className={`mt-1 rounded-md text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-400 ${focus}`}>
                      Coba lagi
                    </button>
                  </div>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-14 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <AlertCircle size={30} className="text-amber-600" aria-hidden="true" />
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {hasFilter ? "Tidak ada data yang cocok" : "Belum ada permintaan perubahan TI"}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {hasFilter
                        ? "Ubah kata kunci atau filter untuk melihat data lain."
                        : "Buat permintaan pertama untuk memulai proses perubahan TI."}
                    </p>
                    <button
                      type="button"
                      onClick={hasFilter ? onResetFilter : onCreate}
                      className={`mt-1 rounded-md text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-400 ${focus}`}
                    >
                      {hasFilter ? "Bersihkan filter" : "Tambah Permintaan"}
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const open = expanded === item.id;
                const jam = formatRentangJam(item.jam_mulai, item.jam_selesai);
                return (
                  <React.Fragment key={item.id}>
                    <tr
                      className={`border-b border-slate-100 dark:border-slate-800/70 ${
                        open ? "bg-emerald-50/50 dark:bg-emerald-950/20" : "hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onToggleExpand(item.id)}
                            aria-expanded={open}
                            aria-controls={`rincian-${item.id}`}
                            aria-label={`${open ? "Tutup" : "Buka"} rincian ${item.judul || item.no_rfc}`}
                            className={`rounded-md p-1 text-slate-600 hover:text-emerald-700 dark:text-slate-300 ${focus}`}
                          >
                            {open ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronRight size={15} aria-hidden="true" />}
                          </button>
                          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                            <FileText size={16} aria-hidden="true" />
                          </span>
                          <button type="button" onClick={() => onDetail(item)} title="Lihat detail permintaan" className={`rounded-md text-left ${focus}`}>
                            <span className="block font-bold text-slate-900 hover:text-emerald-700 dark:text-white">
                              {item.judul || "(Tanpa judul)"}
                            </span>
                            {item.nomor_dokumen && (
                              <span className="block text-[11px] text-slate-500 dark:text-slate-400">{item.nomor_dokumen}</span>
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-100">{item.pemohon || "-"}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.unit_kerja || "-"}</div>
                      </td>
                      <td className="px-4 py-3.5"><RisikoBadge tingkat={item.tingkat_risiko} /></td>
                      <td className="px-4 py-3.5 font-medium">{formatRupiah(item.estimasi_biaya)}</td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800 dark:text-slate-100">{formatTanggalPendek(item.tanggal_perubahan)}</div>
                        {jam && <div className="text-[11px] text-slate-500 dark:text-slate-400">{jam}</div>}
                      </td>
                      <td className="px-4 py-3.5"><StatusBadge status={item.status} /></td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-1">
                          <button type="button" onClick={() => onDetail(item)} aria-label={`Lihat detail ${item.no_rfc}`} title="Lihat detail" className={`rounded-lg p-2 text-slate-600 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-blue-950/40 ${focus}`}>
                            <Eye size={15} aria-hidden="true" />
                          </button>
                          <button type="button" onClick={() => onCetakDocx(item)} disabled={printingId === item.id} aria-label={`Cetak DOCX ${item.no_rfc}`} title="Cetak (DOCX)" className={`rounded-lg p-2 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-emerald-950/40 ${focus}`}>
                            {printingId === item.id ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <FileDown size={15} aria-hidden="true" />}
                          </button>
                          <button type="button" onClick={() => onEdit(item)} disabled={!item.izin.can_edit} aria-label={`Ubah ${item.no_rfc}`} title={item.izin.can_edit ? "Ubah" : "Hanya Draft atau Dikembalikan yang bisa diubah"} className={`rounded-lg p-2 text-slate-600 hover:bg-amber-50 hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-600 dark:text-slate-300 dark:hover:bg-amber-950/40 ${focus}`}>
                            <Pencil size={15} aria-hidden="true" />
                          </button>
                          <button type="button" onClick={() => onDelete(item)} disabled={!item.izin.can_delete} aria-label={`Hapus ${item.no_rfc}`} title={item.izin.can_delete ? "Hapus" : "Hanya Draft yang bisa dihapus"} className={`rounded-lg p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-600 dark:text-slate-300 dark:hover:bg-rose-950/40 ${focus}`}>
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {open && (
                      <tr id={`rincian-${item.id}`} className="border-b border-slate-100 bg-emerald-50/40 dark:border-slate-800/70 dark:bg-emerald-950/10">
                        <td colSpan={7} className="px-6 py-4">
                          <div className="grid gap-5 md:grid-cols-3">
                            {[
                              { icon: <Info size={13} aria-hidden="true" />, judul: "Latar Belakang", isi: item.latar_belakang },
                              { icon: <SlidersHorizontal size={13} aria-hidden="true" />, judul: "Rincian Perubahan", isi: item.rincian_perubahan },
                              { icon: <Info size={13} aria-hidden="true" />, judul: "Risiko & Solusi", isi: [item.risiko_perubahan, item.solusi_diharapkan].filter(Boolean).join(" ") },
                            ].map((b) => (
                              <div key={b.judul}>
                                <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                                  <span className="text-emerald-700 dark:text-emerald-400">{b.icon}</span>
                                  {b.judul}
                                </h3>
                                <p className="line-clamp-4 whitespace-pre-wrap text-xs leading-relaxed text-slate-600 dark:text-slate-300">{b.isi || "-"}</p>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs dark:border-slate-800">
        <span className="text-slate-600 dark:text-slate-400">Menampilkan {start}–{end} dari {meta.total} permintaan</span>
        <div className="flex items-center gap-2">
          <label htmlFor="per-page" className="sr-only">Jumlah data per halaman</label>
          <select id="per-page" value={perPage} onChange={(e) => onPerPageChange(Number(e.target.value))} className={`rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${focus}`}>
            {[10, 25, 50].map((n) => <option key={n} value={n}>{n} per halaman</option>)}
          </select>
          <button type="button" onClick={() => onPageChange(Math.max(1, meta.current_page - 1))} disabled={meta.current_page <= 1 || loading} aria-label="Halaman sebelumnya" className={`rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${focus}`}>
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <span className="min-w-[32px] rounded-lg bg-emerald-700 px-2.5 py-1.5 text-center font-bold text-white" aria-current="page">{meta.current_page}</span>
          <button type="button" onClick={() => onPageChange(meta.current_page + 1)} disabled={meta.current_page >= meta.last_page || loading} aria-label="Halaman berikutnya" className={`rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${focus}`}>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
