"use client";

import { Printer, FileDown, ChevronDown, X, RefreshCw } from "lucide-react";
import { SmkiFormulirHardening } from "@/services/api";
import HardeningPrintSheet from "./HardeningPrintSheet";

interface HardeningPrintModalProps {
  isOpen: boolean;
  selectedForm: SmkiFormulirHardening | null;
  isExporting: number | null;
  isExportDropdownOpen: boolean;
  onClose: () => void;
  onToggleExportDropdown: () => void;
  onDownloadDocx: (id: number, noDokumen: string) => void;
  onTriggerPrint: () => void;
  exportDropdownRef: React.RefObject<HTMLDivElement | null>;
}

export default function HardeningPrintModal({
  isOpen,
  selectedForm,
  isExporting,
  isExportDropdownOpen,
  onClose,
  onToggleExportDropdown,
  onDownloadDocx,
  onTriggerPrint,
  exportDropdownRef,
}: HardeningPrintModalProps) {
  if (!isOpen || !selectedForm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-4xl my-6 bg-slate-100 dark:bg-slate-950 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[95vh] flex flex-col">

        {/* Toolbar Cetak & Ekspor */}
        <div className="no-print px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#064e3b] to-[#059669] flex items-center justify-center text-white">
              <Printer size={16} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-none">
                Cetak &amp; Ekspor Dokumen Resmi
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5 font-mono">{selectedForm.no_dokumen}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            {/* Tombol Cetak Langsung */}
            <button
              id="btn-print-direct"
              type="button"
              onClick={onTriggerPrint}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs shadow-sm transition-all"
              title="Cetak langsung dokumen formulir atau simpan sebagai PDF"
            >
              <Printer size={14} />
              <span>Cetak Formulir</span>
            </button>

            {/* Dropdown Ekspor */}
            <div className="relative" ref={exportDropdownRef}>
              <button
                id="btn-ekspor-dropdown"
                type="button"
                onClick={onToggleExportDropdown}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f2540] hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-all border border-slate-700/50"
              >
                <FileDown size={13} />
                <span>Ekspor Dokumen</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${isExportDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isExportDropdownOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-56 z-50 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden divide-y divide-slate-100 dark:divide-slate-700">
                  {/* Download Word */}
                  <button
                    type="button"
                    id="btn-download-word"
                    onClick={() => onDownloadDocx(selectedForm.id, selectedForm.no_dokumen)}
                    disabled={isExporting === selectedForm.id}
                    className="w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center flex-shrink-0">
                      {isExporting === selectedForm.id ? (
                        <RefreshCw size={14} className="text-blue-600 animate-spin" />
                      ) : (
                        <FileDown size={14} className="text-blue-600 dark:text-blue-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 dark:text-white">
                        {isExporting === selectedForm.id ? "Mengunduh..." : "Download Word (.docx)"}
                      </div>
                      <div className="text-[10px] text-slate-400">Template FR-047 resmi terisi</div>
                    </div>
                  </button>

                  {/* Cetak / PDF */}
                  <button
                    type="button"
                    onClick={onTriggerPrint}
                    className="w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center flex-shrink-0">
                      <Printer size={14} className="text-rose-600 dark:text-rose-400" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 dark:text-white">Cetak Dokumen / PDF</div>
                      <div className="text-[10px] text-slate-400">Dialog print &amp; simpan PDF</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Document Container */}
        <div className="p-4 sm:p-8 overflow-y-auto flex-1 flex justify-center bg-slate-200/70 dark:bg-slate-950/80">
          <div
            className="w-full max-w-3xl bg-white text-black shadow-2xl border border-slate-300 font-sans text-xs leading-normal"
            style={{ minHeight: "1050px", backgroundColor: "#ffffff", color: "#000000" }}
          >
            <HardeningPrintSheet doc={selectedForm} />
          </div>
        </div>
      </div>
    </div>
  );
}
