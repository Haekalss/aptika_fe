"use client";

import { KeyRound, Edit3, Printer, Trash2 } from "lucide-react";
import { SmkiDaftarKriptografi } from "@/services/api";
import { formatTanggalCetak, renderStatusBadge } from "./daftarKriptografiUtils";

interface Props {
  isOpen: boolean;
  selectedForm: SmkiDaftarKriptografi | null;
  onClose: () => void;
  onOpenEdit: (form: SmkiDaftarKriptografi) => void;
  onOpenPrintModal: (form: SmkiDaftarKriptografi) => void;
  onOpenDelete: () => void;
}

export default function DaftarKriptografiDetailModal({
  isOpen,
  selectedForm,
  onClose,
  onOpenEdit,
  onOpenPrintModal,
  onOpenDelete,
}: Props) {
  if (!isOpen || !selectedForm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-5xl my-6 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              SMKI · Daftar Kriptografi · Detail Dokumen
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <KeyRound size={18} className="text-violet-600" />
              <span>{selectedForm.no_dokumen}</span>
              {renderStatusBadge(selectedForm.status)}
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button type="button" onClick={onClose} className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs">
              ← Kembali
            </button>
            <button type="button" onClick={() => { onClose(); onOpenEdit(selectedForm); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs">
              <Edit3 size={13} />
              <span>Edit</span>
            </button>
            <button type="button" onClick={() => { onClose(); onOpenPrintModal(selectedForm); }} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs">
              <Printer size={13} />
              <span>Cetak &amp; Excel</span>
            </button>
            <button type="button" onClick={onOpenDelete} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs">
              <Trash2 size={13} />
              <span>Hapus</span>
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
            <div><span className="text-[10px] text-slate-400 uppercase font-bold block">Kategori</span><strong>{selectedForm.kategori_dokumen}</strong></div>
            <div><span className="text-[10px] text-slate-400 uppercase font-bold block">Versi</span><strong className="font-mono">{selectedForm.versi}</strong></div>
            <div><span className="text-[10px] text-slate-400 uppercase font-bold block">Berlaku Efektif</span><strong>{formatTanggalCetak(selectedForm.tanggal_berlaku_efektif)}</strong></div>
            <div><span className="text-[10px] text-slate-400 uppercase font-bold block">Terakhir Update</span><strong>{formatTanggalCetak(selectedForm.terakhir_update)}</strong></div>
            <div><span className="text-[10px] text-slate-400 uppercase font-bold block">Disusun oleh</span><strong>{selectedForm.disusun_oleh || "-"}</strong></div>
            <div><span className="text-[10px] text-slate-400 uppercase font-bold block">Diperiksa oleh</span><strong>{selectedForm.diperiksa_oleh || "-"}</strong></div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0f2540] text-white text-[10px] font-bold uppercase">
                  <th className="p-2.5 text-center w-10">No</th>
                  <th className="p-2.5">Enkripsi</th>
                  <th className="p-2.5">Tempat Diterapkan</th>
                  <th className="p-2.5">Algoritma Enkripsi</th>
                  <th className="p-2.5">Key Management</th>
                  <th className="p-2.5">Pemegang Kunci</th>
                  <th className="p-2.5">Penerbit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(selectedForm.items || []).map((item, idx) => (
                  <tr key={item.id ?? idx}>
                    <td className="p-2.5 text-center font-bold text-slate-400">{idx + 1}</td>
                    <td className="p-2.5 font-mono font-bold text-slate-800 dark:text-white">{item.enkripsi}</td>
                    <td className="p-2.5">{item.tempat_diterapkan}</td>
                    <td className="p-2.5">{item.algoritma_enkripsi || "-"}</td>
                    <td className="p-2.5">{item.key_management || "-"}</td>
                    <td className="p-2.5">{item.pemegang_kunci || "-"}</td>
                    <td className="p-2.5">{item.penerbit || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
