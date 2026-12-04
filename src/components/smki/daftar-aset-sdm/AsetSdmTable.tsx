"use client";

import React from "react";
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  GraduationCap,
  Loader2,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { AsetSdm, AsetSdmMeta } from "@/services/smki/daftarAsetSDM";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1";
const th = "px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300";

interface AsetSdmTableProps {
  rows: AsetSdm[];
  meta: AsetSdmMeta;
  loading: boolean;
  error: string | null;
  hasFilter: boolean;
  expanded: number | null;
  perPage: number;
  onToggleExpand: (id: number) => void;
  onViewDetail: (item: AsetSdm) => void;
  onEdit: (id: number) => void;
  onDelete: (item: AsetSdm) => void;
  onRetry: () => void;
  onResetFilter: () => void;
  onCreate: () => void;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

export default function AsetSdmTable({
  rows,
  meta,
  loading,
  error,
  hasFilter,
  expanded,
  perPage,
  onToggleExpand,
  onViewDetail,
  onEdit,
  onDelete,
  onRetry,
  onResetFilter,
  onCreate,
  onPageChange,
  onPerPageChange,
}: AsetSdmTableProps) {
  const totalPages = Math.max(1, meta.last_page);
  const currentPage = meta.current_page;
  const start = (currentPage - 1) * meta.per_page;

  const renderBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan={6} className="py-14 text-center" role="status">
            <div className="flex flex-col items-center gap-2">
              <Loader2 size={24} className="animate-spin text-emerald-600" aria-hidden="true" />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Memuat data aset SDM...</span>
            </div>
          </td>
        </tr>
      );
    }
    if (error) {
      return (
        <tr>
          <td colSpan={6} className="py-14 text-center" role="alert">
            <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
              <AlertCircle size={30} className="text-rose-600" aria-hidden="true" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Data gagal dimuat</span>
              <button type="button" onClick={onRetry} className={`mt-1 rounded-md text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-400 ${focus}`}>
                Coba lagi
              </button>
            </div>
          </td>
        </tr>
      );
    }
    if (rows.length === 0) {
      return (
        <tr>
          <td colSpan={6} className="py-14 text-center">
            <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
              <AlertCircle size={30} className="text-amber-600" aria-hidden="true" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {hasFilter ? "Tidak ada data yang cocok" : "Belum ada aset SDM"}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {hasFilter
                  ? "Ubah kata kunci atau filter untuk melihat data lain."
                  : "Tambahkan personel pertama untuk mulai menyusun inventaris SDM."}
              </p>
              {hasFilter ? (
                <button type="button" onClick={onResetFilter} className={`mt-1 rounded-md text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-400 ${focus}`}>
                  Bersihkan filter
                </button>
              ) : (
                <button type="button" onClick={onCreate} className={`mt-1 rounded-md text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-400 ${focus}`}>
                  Tambah Aset SDM
                </button>
              )}
            </div>
          </td>
        </tr>
      );
    }

    return rows.map((item) => {
      const isOpen = expanded === item.id;
      return (
        <React.Fragment key={item.id}>
          <tr className={`border-b border-slate-100 dark:border-slate-800/70 ${isOpen ? "bg-emerald-50/50 dark:bg-emerald-950/20" : "hover:bg-slate-50/70 dark:hover:bg-slate-800/30"}`}>
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleExpand(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`detail-${item.id}`}
                  aria-label={`${isOpen ? "Tutup" : "Buka"} rincian ${item.nama}`}
                  className={`rounded-md p-1 text-slate-600 hover:text-emerald-700 dark:text-slate-300 ${focus}`}
                >
                  {isOpen ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronRight size={15} aria-hidden="true" />}
                </button>
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <Users size={16} aria-hidden="true" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{item.nama}</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">{item.nip}</div>
                </div>
              </div>
            </td>
            <td className="px-4 py-3.5">
              <div className="font-semibold text-slate-800 dark:text-slate-100">{item.jabatan || "-"}</div>
              {item.tmt_jabatan_label && (
                <div className="text-[11px] text-slate-600 dark:text-slate-400">TMT {item.tmt_jabatan_label}</div>
              )}
            </td>
            <td className="px-4 py-3.5">{item.unit_kerja}</td>
            <td className="px-4 py-3.5">{item.jabatan_smki}</td>
            <td className="px-4 py-3.5">
              <div className="font-semibold text-slate-800 dark:text-slate-100">{item.jenjang} {item.jurusan}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">Lulus {item.tahun_lulus}</div>
            </td>
            <td className="px-4 py-3.5">
              <div className="flex items-center justify-center gap-1">
                <button type="button" onClick={() => onViewDetail(item)} aria-label={`Lihat detail ${item.nama}`} title="Lihat detail" className={`rounded-lg p-2 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-emerald-950/40 ${focus}`}>
                  <Eye size={15} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => onEdit(item.id)} aria-label={`Ubah data ${item.nama}`} title="Ubah data" className={`rounded-lg p-2 text-slate-600 hover:bg-amber-50 hover:text-amber-700 dark:text-slate-300 dark:hover:bg-amber-950/40 ${focus}`}>
                  <Pencil size={15} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => onDelete(item)} aria-label={`Hapus data ${item.nama}`} title="Hapus data" className={`rounded-lg p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/40 ${focus}`}>
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            </td>
          </tr>
          {isOpen && (
            <tr id={`detail-${item.id}`} className="border-b border-slate-100 bg-emerald-50/40 dark:border-slate-800/70 dark:bg-emerald-950/10">
              <td colSpan={6} className="px-6 py-4">
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <h3 className="mb-1.5 flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <ClipboardList size={13} aria-hidden="true" />
                      </span>
                      Tanggung Jawab
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">{item.tanggung_jawab}</p>
                  </div>
                  <div>
                    <h3 className="mb-1.5 flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <GraduationCap size={13} aria-hidden="true" />
                      </span>
                      Pelatihan yang Pernah Diikuti
                    </h3>
                    {item.pelatihan.length === 0 ? (
                      <p className="text-xs text-slate-600 dark:text-slate-400">Belum ada pelatihan tercatat.</p>
                    ) : (
                      <ul className="flex flex-col gap-1 text-xs text-slate-700 dark:text-slate-300">
                        {item.pelatihan.map((p, i) => (
                          <li key={p.id ?? i} className="flex justify-between gap-3">
                            <span>{p.nama}</span>
                            <span className="font-semibold text-slate-600 dark:text-slate-400">{p.tahun}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </td>
            </tr>
          )}
        </React.Fragment>
      );
    });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <h2 className="text-sm font-extrabold text-slate-800 dark:text-white">Daftar Aset SDM</h2>
        <span className="text-xs text-slate-600 dark:text-slate-400">{meta.total} personel</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] text-left text-xs text-slate-700 dark:text-slate-300">
          <thead className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40">
            <tr>
              <th className={th}>Nama / Kode Aset</th>
              <th className={th}>Jabatan / TMT</th>
              <th className={th}>Unit Kerja</th>
              <th className={th}>Jabatan SMKI</th>
              <th className={th}>Pendidikan</th>
              <th className={`${th} text-center`}>Aksi</th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs dark:border-slate-800">
        <span className="text-slate-600 dark:text-slate-400">
          Menampilkan {meta.total === 0 ? 0 : start + 1}–{start + rows.length} dari {meta.total} aset SDM
        </span>
        <div className="flex items-center gap-2">
          <label htmlFor="per-page" className="sr-only">Jumlah data per halaman</label>
          <select
            id="per-page"
            value={perPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
            className={`rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${focus}`}
          >
            {[10, 25, 50].map((n) => (
              <option key={n} value={n}>{n} per halaman</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1 || loading}
            aria-label="Halaman sebelumnya"
            className={`rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${focus}`}
          >
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <span className="min-w-[32px] rounded-lg bg-emerald-700 px-2.5 py-1.5 text-center font-bold text-white" aria-current="page">
            {currentPage}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages || loading}
            aria-label="Halaman berikutnya"
            className={`rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${focus}`}
          >
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
