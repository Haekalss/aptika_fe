"use client";

import React from "react";
import { FileText, X, Info, Download, Loader2 } from "lucide-react";

interface BeritaAcaraExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  exportDocNo: string;
  setExportDocNo: (val: string) => void;
  exportRevisi: string;
  setExportRevisi: (val: string) => void;
  exportTanggalBerlaku: string;
  setExportTanggalBerlaku: (val: string) => void;
  downloadingDocx: boolean;
  onExport: () => void;
}

export function BeritaAcaraExportModal({
  isOpen,
  onClose,
  exportDocNo,
  setExportDocNo,
  exportRevisi,
  setExportRevisi,
  exportTanggalBerlaku,
  setExportTanggalBerlaku,
  downloadingDocx,
  onExport,
}: BeritaAcaraExportModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden">
        <div className="px-6 py-5 bg-emerald-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <FileText size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Detail Dokumen FR-014</h3>
              <p className="text-[11px] text-emerald-100/80">Isi informasi header sebelum ekspor</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/60 flex items-start gap-3 text-xs text-blue-800 dark:text-blue-300">
            <Info size={18} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Informasi ini akan terisi pada header tabel dokumen Word. Kosongkan jika ingin menggunakan nilai default dari template FR-014.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              # No. Dokumen
            </label>
            <input
              type="text"
              value={exportDocNo}
              onChange={(e) => setExportDocNo(e.target.value)}
              placeholder="Contoh: BA-001/SMKI/2025"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              No. Revisi
            </label>
            <input
              type="text"
              value={exportRevisi}
              onChange={(e) => setExportRevisi(e.target.value)}
              placeholder="Contoh: 1.0"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Tanggal Berlaku
            </label>
            <input
              type="text"
              value={exportTanggalBerlaku}
              onChange={(e) => setExportTanggalBerlaku(e.target.value)}
              placeholder="Contoh: 15 September 2025"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-300"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={downloadingDocx}
              onClick={onExport}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white shadow-sm transition-all"
            >
              {downloadingDocx ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              <span>Unduh Dokumen (.docx)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
