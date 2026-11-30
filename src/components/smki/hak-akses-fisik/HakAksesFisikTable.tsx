"use client";

import React from "react";
import { Download, Eye, FileText, Loader2, Pencil, Trash2 } from "lucide-react";

interface HakAksesFisikTableProps {
  items: any[];
  loading: boolean;
  meta: { current_page: number; per_page: number };
  onDownload: (item: any) => void;
  onPreview: (item: any) => void;
  onEdit: (item: any) => void;
  onDelete: (item: any) => void;
}

export function HakAksesFisikTable({
  items,
  loading,
  meta,
  onDownload,
  onPreview,
  onEdit,
  onDelete,
}: HakAksesFisikTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-wider text-[10px] border-b border-slate-100 dark:border-slate-800">
          <tr>
            <th className="py-3.5 px-4 text-center w-12">NO</th>
            <th className="py-3.5 px-4">NO. DOKUMEN</th>
            <th className="py-3.5 px-4">NAMA PEMOHON</th>
            <th className="py-3.5 px-4">UNIT KERJA / JABATAN</th>
            <th className="py-3.5 px-4">JENIS & SIFAT AKSES</th>
            <th className="py-3.5 px-4">AREA / RUANGAN</th>
            <th className="py-3.5 px-4 text-center">STATUS</th>
            <th className="py-3.5 px-4 text-center w-28">AKSI</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {loading ? (
            <tr>
              <td colSpan={8} className="py-12 text-center text-slate-500">
                <Loader2 size={24} className="animate-spin mx-auto text-emerald-600 mb-2" />
                Memuat data formulir hak akses fisik...
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-12 text-center text-slate-500">
                <FileText size={32} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                Belum ada pengajuan hak akses fisik yang tercatat.
              </td>
            </tr>
          ) : (
            items.map((item, index) => {
              const ruanganArr = Array.isArray(item.ruangan_akses) ? item.ruangan_akses : [];
              const ruanganText = ruanganArr.length > 0 ? ruanganArr.join(", ") : "-";
              const jenis = item.jenis_permintaan || "Pendaftaran";
              const sifat = item.sifat_akses || "Permanen";
              const isApproved = item.status_pengajuan === "Approved";
              const isRejected = item.status_pengajuan === "Rejected";

              return (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 text-center font-medium text-slate-500">
                    {(meta.current_page - 1) * meta.per_page + index + 1}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">{item.nomor_dokumen}</td>
                  <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">
                    {item.nama_pemohon}
                    {item.nip && <div className="text-[10px] font-normal text-slate-400">NIP. {item.nip}</div>}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-medium text-slate-800 dark:text-slate-200">{item.unit_kerja || "Bidang Aplikasi Informatika"}</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <span className="text-slate-600 dark:text-slate-400">{item.jabatan || "Pegawai"}</span>
                  </td>
                  <td className="py-3.5 px-4 font-medium">
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{sifat}</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <span className="text-slate-600 dark:text-slate-400">{jenis === "Pendaftaran" ? "Baru" : "Tutup"}</span>
                  </td>
                  <td className="py-3.5 px-4 max-w-xs truncate" title={ruanganText}>{ruanganText}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isApproved
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : isRejected
                        ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    }`}>
                      {item.status_pengajuan || "Approved"}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="inline-flex items-center justify-center gap-1.5 text-slate-400">
                      <button type="button" onClick={() => onDownload(item)} title="Unduh Microsoft Word (.docx)" className="p-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors"><Download size={14} /></button>
                      <button type="button" onClick={() => onPreview(item)} title="Preview Dokumen Resmi FR-019" className="p-1.5 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"><Eye size={14} /></button>
                      <button type="button" onClick={() => onEdit(item)} title="Edit Data Pengajuan" className="p-1.5 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors"><Pencil size={14} /></button>
                      <button type="button" onClick={() => onDelete(item)} title="Hapus Data Pengajuan" className="p-1.5 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"><Trash2 size={14} /></button>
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
