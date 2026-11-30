"use client";

import React from "react";
import { FileText, FileSpreadsheet, X, ChevronDown, Download } from "lucide-react";
import { HeaderInfoFR010 } from "@/services/smki/komunikasiService";

interface KomunikasiExportModalProps {
  isOpen: boolean;
  exportType: "pdf" | "excel" | null;
  exportData: HeaderInfoFR010;
  periodeOptions: string[];
  isExporting: boolean;
  onChange: (data: HeaderInfoFR010) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const INPUT_CLASS =
  "w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071733] text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#0f8b58]/20 focus:border-[#0f8b58] outline-none";

export default function KomunikasiExportModal({
  isOpen,
  exportType,
  exportData,
  periodeOptions,
  isExporting,
  onChange,
  onClose,
  onSubmit,
}: KomunikasiExportModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#0d1d36] w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            {exportType === "pdf" ? (
              <FileText size={20} className="text-rose-500" />
            ) : (
              <FileSpreadsheet size={20} className="text-emerald-600" />
            )}
            Pengaturan Ekspor {exportType === "pdf" ? "PDF" : "Excel"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 flex flex-col gap-4">
          <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 p-3 rounded-xl text-[13px] font-medium mb-2 border border-blue-100 dark:border-blue-800">
            Silakan sesuaikan identitas formulir dan pilih <strong>periode data</strong> yang ingin diekspor.
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nomor Dokumen</label>
            <input
              type="text"
              required
              value={exportData.no_dokumen}
              onChange={(e) => onChange({ ...exportData, no_dokumen: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">No. Revisi</label>
              <input
                type="text"
                required
                value={exportData.no_revisi}
                onChange={(e) => onChange({ ...exportData, no_revisi: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Periode Data</label>
              <div className="relative">
                <select
                  value={exportData.periode}
                  onChange={(e) => onChange({ ...exportData, periode: e.target.value })}
                  className={`${INPUT_CLASS} appearance-none cursor-pointer`}
                >
                  {periodeOptions.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tanggal Berlaku</label>
            <input
              type="text"
              required
              value={exportData.tanggal_berlaku}
              onChange={(e) => onChange({ ...exportData, tanggal_berlaku: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Disusun (Nama)</label>
              <input
                type="text"
                value={exportData.disusun_nama || ""}
                onChange={(e) => onChange({ ...exportData, disusun_nama: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">NIP Penyusun</label>
              <input
                type="text"
                value={exportData.disusun_nip || ""}
                onChange={(e) => onChange({ ...exportData, disusun_nip: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Mengetahui (Nama)</label>
              <input
                type="text"
                value={exportData.mengetahui_nama || ""}
                onChange={(e) => onChange({ ...exportData, mengetahui_nama: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">NIP Pengetahui</label>
              <input
                type="text"
                value={exportData.mengetahui_nip || ""}
                onChange={(e) => onChange({ ...exportData, mengetahui_nip: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Kota</label>
              <input
                type="text"
                value={exportData.kota || ""}
                onChange={(e) => onChange({ ...exportData, kota: e.target.value })}
                className={INPUT_CLASS}
                placeholder="Bandung"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tanggal Tanda Tangan</label>
              <input
                type="date"
                value={exportData.tanggal_ttd || ""}
                onChange={(e) => onChange({ ...exportData, tanggal_ttd: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isExporting}
              className="px-5 py-2 text-sm font-bold text-white bg-[#0f8b58] hover:bg-[#0c7449] active:scale-[0.98] rounded-xl flex items-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isExporting ? "Memproses Ekspor..." : (
                <>
                  <Download size={16} />
                  Ekspor Sekarang
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
