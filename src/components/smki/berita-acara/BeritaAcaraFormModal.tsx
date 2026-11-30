"use client";

import React from "react";
import { Plus, Pencil, X, CheckCircle2, Loader2, Ban } from "lucide-react";
import { DetailMediaItem, BeritaAcaraLookupData } from "@/services/api";
import { BeritaAcaraFormMediaTable } from "./BeritaAcaraFormMediaTable";

export function BeritaAcaraFormModal({
  isOpen,
  onClose,
  isEditMode,
  submitting,
  lookups,
  formTanggalPelaksanaan,
  setFormTanggalPelaksanaan,
  formPelaksanaId,
  setFormPelaksanaId,
  setFormPelaksanaCustom,
  formNipPelaksana,
  setFormNipPelaksana,
  formAlasan,
  setFormAlasan,
  formDiketahuiCustom,
  setFormDiketahuiCustom,
  formNipDiketahui,
  setFormNipDiketahui,
  formDiketahuiId,
  setFormDiketahuiId,
  mediaItems,
  onOpenAddMedia,
  onOpenEditMedia,
  onDeleteMedia,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  isEditMode: boolean;
  submitting: boolean;
  lookups: BeritaAcaraLookupData;
  formTanggalPelaksanaan: string;
  setFormTanggalPelaksanaan: (v: string) => void;
  formPelaksanaId: string;
  setFormPelaksanaId: (v: string) => void;
  setFormPelaksanaCustom: (v: string) => void;
  formNipPelaksana: string;
  setFormNipPelaksana: (v: string) => void;
  formAlasan: string;
  setFormAlasan: (v: string) => void;
  formDiketahuiCustom: string;
  setFormDiketahuiCustom: (v: string) => void;
  formNipDiketahui: string;
  setFormNipDiketahui: (v: string) => void;
  formDiketahuiId: string;
  setFormDiketahuiId: (v: string) => void;
  mediaItems: DetailMediaItem[];
  onOpenAddMedia: () => void;
  onOpenEditMedia: (idx: number) => void;
  onDeleteMedia: (idx: number) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  if (!isOpen) return null;

  const handleSelectDiketahui = (val: string) => {
    setFormDiketahuiId(val);
    const found = val ? lookups.users.find((u) => u.id === Number(val)) : null;
    if (found) setFormDiketahuiCustom(found.name);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              {isEditMode ? <Pencil size={15} /> : <Plus size={15} strokeWidth={2.5} />}
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {isEditMode ? "Edit Data Berita Acara" : "Tambah Data Berita Acara"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-1.5 h-4 bg-emerald-600 rounded-full" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Data Utama</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tanggal Pelaksanaan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formTanggalPelaksanaan}
                  onChange={(e) => setFormTanggalPelaksanaan(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Pelaksana <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formPelaksanaId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormPelaksanaId(val);
                    const found = val ? lookups.users.find((u) => u.id === Number(val)) : null;
                    setFormPelaksanaCustom(found ? found.name : "");
                  }}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                >
                  <option value="">Nama Pelaksana</option>
                  {lookups.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} {u.position ? `(${u.position})` : ""}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={formNipPelaksana}
                  onChange={(e) => setFormNipPelaksana(e.target.value)}
                  placeholder="NIP Pelaksana (untuk spesimen TTE)"
                  className="mt-1.5 w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Alasan Penghancuran <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={formAlasan}
                  onChange={(e) => setFormAlasan(e.target.value)}
                  placeholder="Masukkan alasan penghancuran media secara detail..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none h-[78px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Yang Mengetahui <span className="text-rose-500">*</span>
                </label>
                <div className="space-y-1.5">
                  <input
                    type="text"
                    value={formDiketahuiCustom}
                    onChange={(e) => setFormDiketahuiCustom(e.target.value)}
                    placeholder="Nama pemberi izin..."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    value={formNipDiketahui}
                    onChange={(e) => setFormNipDiketahui(e.target.value)}
                    placeholder="NIP pemberi izin (untuk spesimen TTE)"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                  <select
                    value={formDiketahuiId}
                    onChange={(e) => handleSelectDiketahui(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  >
                    <option value="">Nama Pengawas</option>
                    {lookups.users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} {u.position ? `(${u.position})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-4 bg-emerald-600 rounded-full" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-white">Detail Media</h4>
              </div>
              <button
                type="button"
                onClick={onOpenAddMedia}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm transition-colors"
              >
                <Plus size={14} />
                <span>Tambah Media</span>
              </button>
            </div>

            <BeritaAcaraFormMediaTable
              mediaItems={mediaItems}
              onOpenEditMedia={onOpenEditMedia}
              onDeleteMedia={onDeleteMedia}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-300 transition-colors"
            >
              <Ban size={13} className="text-slate-400" />
              <span>Batal</span>
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white shadow-sm transition-all"
            >
              {submitting ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
              <span>{isEditMode ? "Simpan Perubahan" : "Simpan"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
