"use client";

import { Printer, FileSpreadsheet, ChevronDown, X, RefreshCw } from "lucide-react";
import { SmkiDaftarKriptografi } from "@/services/api";
import DaftarKriptografiPrintSheet from "./DaftarKriptografiPrintSheet";

interface Props {
  isOpen: boolean;
  selectedForm: SmkiDaftarKriptografi | null;
  isExporting: number | null;
  isExportDropdownOpen: boolean;
  onClose: () => void;
  onToggleExportDropdown: () => void;
  onDownloadExcel: (id: number, noDokumen: string) => void;
  onTriggerPrint: () => void;
  exportDropdownRef: React.RefObject<HTMLDivElement | null>;
}

export default function DaftarKriptografiPrintModal({
  isOpen,
  selectedForm,
  isExporting,
  isExportDropdownOpen,
  onClose,
  onToggleExportDropdown,
  onDownloadExcel,
  onTriggerPrint,
  exportDropdownRef,
}: Props) {
  if (!isOpen || !selectedForm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-4xl my-6 bg-slate-100 dark:bg-slate-950 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[95vh] flex flex-col">
        <div className="no-print px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-none">
              Cetak &amp; Ekspor Daftar Kriptografi
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5 font-mono">{selectedForm.no_dokumen}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onTriggerPrint}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
            >
              <Printer size={14} />
              <span>Cetak / PDF</span>
            </button>

            <div className="relative" ref={exportDropdownRef}>
              <button
                type="button"
                onClick={onToggleExportDropdown}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f2540] hover:bg-slate-800 text-white font-bold text-xs"
              >
                <FileSpreadsheet size={13} />
                <span>Ekspor</span>
                <ChevronDown size={13} className={isExportDropdownOpen ? "rotate-180" : ""} />
              </button>

              {isExportDropdownOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-56 z-50 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden divide-y divide-slate-100 dark:divide-slate-700">
                  <button
                    type="button"
                    onClick={() => onDownloadExcel(selectedForm.id, selectedForm.no_dokumen)}
                    disabled={isExporting === selectedForm.id}
                    className="w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-left disabled:opacity-50"
                  >
                    {isExporting === selectedForm.id ? (
                      <RefreshCw size={14} className="text-emerald-600 animate-spin" />
                    ) : (
                      <FileSpreadsheet size={14} className="text-emerald-600" />
                    )}
                    <div>
                      <div className="font-bold">Download Excel (.xlsx)</div>
                      <div className="text-[10px] text-slate-400">Format resmi spreadsheet</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-8 overflow-y-auto flex-1 flex justify-center bg-slate-200/70 dark:bg-slate-950/80">
          <div className="w-full max-w-3xl bg-white text-black shadow-2xl border border-slate-300 text-xs">
            <DaftarKriptografiPrintSheet doc={selectedForm} />
          </div>
        </div>
      </div>
    </div>
  );
}
