"use client";

import { Printer, FileDown, ChevronDown, X, RefreshCw } from "lucide-react";
import { SmkiFr042Rekomendasi } from "@/services/api";
import Fr042PrintSheet from "./Fr042PrintSheet";

interface Props {
  isOpen: boolean;
  selectedForm: SmkiFr042Rekomendasi | null;
  isExporting: number | null;
  isExportDropdownOpen: boolean;
  onClose: () => void;
  onToggleExportDropdown: () => void;
  onDownloadDocx: (id: number, noDokumen: string) => void;
  onTriggerPrint: () => void;
  exportDropdownRef: React.RefObject<HTMLDivElement | null>;
}

export default function Fr042PrintModal({
  isOpen, selectedForm, isExporting, isExportDropdownOpen,
  onClose, onToggleExportDropdown, onDownloadDocx, onTriggerPrint, exportDropdownRef,
}: Props) {
  if (!isOpen || !selectedForm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-4xl my-6 bg-slate-100 dark:bg-slate-950 rounded-2xl shadow-2xl overflow-hidden border max-h-[95vh] flex flex-col">
        <div className="no-print px-5 py-3.5 bg-white dark:bg-slate-900 border-b flex flex-wrap justify-between items-center gap-3">
          <div>
            <h3 className="text-sm font-extrabold">Cetak &amp; Ekspor Dokumen FR-042</h3>
            <p className="text-[11px] text-slate-400 font-mono">{selectedForm.no_dokumen}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onTriggerPrint} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs"><Printer size={14} />Cetak / PDF</button>
            <div className="relative" ref={exportDropdownRef}>
              <button type="button" onClick={onToggleExportDropdown} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f2540] text-white font-bold text-xs">
                <FileDown size={13} />Ekspor<ChevronDown size={13} />
              </button>
              {isExportDropdownOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-56 z-50 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border overflow-hidden">
                  <button type="button" onClick={() => onDownloadDocx(selectedForm.id, selectedForm.no_dokumen)} disabled={isExporting === selectedForm.id} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold text-left">
                    {isExporting === selectedForm.id ? <RefreshCw size={14} className="animate-spin text-blue-600" /> : <FileDown size={14} className="text-blue-600" />}
                    <div><div className="font-bold">Download Word (.docx)</div><div className="text-[10px] text-slate-400">Format resmi FR-042</div></div>
                  </button>
                </div>
              )}
            </div>
            <button type="button" onClick={onClose} className="p-2 text-slate-400 rounded-lg"><X size={18} /></button>
          </div>
        </div>
        <div className="p-4 sm:p-8 overflow-y-auto flex-1 flex justify-center bg-slate-200/70">
          <div className="w-full max-w-3xl bg-white text-black shadow-2xl border"><Fr042PrintSheet doc={selectedForm} /></div>
        </div>
      </div>
    </div>
  );
}
