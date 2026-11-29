"use client";

import React from "react";
import { FileEdit, X, Download, Loader2 } from "lucide-react";

interface SoftwareStandarExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  exportNoDokumen: string;
  setExportNoDokumen: (val: string) => void;
  exportNoRevisi: string;
  setExportNoRevisi: (val: string) => void;
  exportTanggalBerlaku: string;
  setExportTanggalBerlaku: (val: string) => void;
  downloadingDocx: boolean;
  onExport: () => void;
}

export function SoftwareStandarExportModal({
  isOpen,
  onClose,
  exportNoDokumen,
  setExportNoDokumen,
  exportNoRevisi,
  setExportNoRevisi,
  exportTanggalBerlaku,
  setExportTanggalBerlaku,
  downloadingDocx,
  onExport,
}: SoftwareStandarExportModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-teal-600 to-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <FileEdit size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold">Detail Dokumen FR-017</h3>
              <p className="text-[11px] text-teal-100">Isi informasi header sebelum ekspor</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 text-xs text-blue-800 dark:text-blue-200">
            <strong>Informasi ini akan terisi pada header tabel dokumen Word.</strong>
            <br />
            Kosongkan jika ingin menggunakan nilai default dari template FR-017.
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              No. Dokumen
            </label>
            <input
              type="text"
              value={exportNoDokumen}
              onChange={(e) => setExportNoDokumen(e.target.value)}
              placeholder="FR-017/KOM.03.05/ SANDIKAMI"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-medium text-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              No. Revisi
            </label>
            <input
              type="text"
              value={exportNoRevisi}
              onChange={(e) => setExportNoRevisi(e.target.value)}
              placeholder="1.0"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-medium text-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              Tanggal Berlaku
            </label>
            <input
              type="text"
              value={exportTanggalBerlaku}
              onChange={(e) => setExportTanggalBerlaku(e.target.value)}
              placeholder="07 Juli 2022"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-medium text-slate-800 dark:text-white"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={downloadingDocx}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 transition-all"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onExport}
              disabled={downloadingDocx}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-500/20 transition-all disabled:opacity-50 cursor-pointer"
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
