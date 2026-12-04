import React from "react";
import { ArrowLeft, Pencil, FileSpreadsheet, RefreshCw, Printer } from "lucide-react";

interface DetailActionBarProps {
  formulirId: string | number;
  isExportingExcel: boolean;
  onBack: () => void;
  onEdit: (id: string | number) => void;
  onExportExcel: () => void;
  onPrint: () => void;
}

export default function DetailActionBar({
  formulirId,
  isExportingExcel,
  onBack,
  onEdit,
  onExportExcel,
  onPrint,
}: DetailActionBarProps) {
  return (
    <div className="max-w-[297mm] mx-auto mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold transition cursor-pointer"
      >
        <ArrowLeft size={16} />
        <span>Kembali ke Daftar</span>
      </button>

      <div className="flex items-center gap-2.5">
        <button
          onClick={() => onEdit(formulirId)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer"
        >
          <Pencil size={14} />
          <span>Edit Formulir</span>
        </button>

        <button
          onClick={onExportExcel}
          disabled={isExportingExcel}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
        >
          {isExportingExcel ? (
            <RefreshCw size={14} className="animate-spin" />
          ) : (
            <FileSpreadsheet size={15} />
          )}
          <span>Unduh Excel (.xlsx)</span>
        </button>

        <button
          onClick={onPrint}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          <Printer size={15} />
          <span>Cetak Dokumen (Print / PDF Landscape)</span>
        </button>
      </div>
    </div>
  );
}
