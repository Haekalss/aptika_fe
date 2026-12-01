"use client";

import { ShieldCheck, Edit3, Printer, Trash2 } from "lucide-react";
import { SmkiKerentananWeb } from "@/services/api";
import { renderStatusBadge } from "./kerentananWebUtils";
import { KerentananWebDetailMetadataCard } from "./KerentananWebDetailMetadataCard";
import { KerentananWebDetailChecklistTable } from "./KerentananWebDetailChecklistTable";

interface Props {
  isOpen: boolean;
  selectedForm: SmkiKerentananWeb | null;
  onClose: () => void;
  onOpenEdit: (form: SmkiKerentananWeb) => void;
  onOpenPrintModal: (form: SmkiKerentananWeb) => void;
  onOpenDelete: () => void;
}

export default function KerentananWebDetailModal({
  isOpen,
  selectedForm,
  onClose,
  onOpenEdit,
  onOpenPrintModal,
  onOpenDelete,
}: Props) {
  if (!isOpen || !selectedForm) return null;

  const isSelesai = selectedForm.status === "Selesai";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-6xl my-6 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-800/40 flex-shrink-0">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              SMKI · Checklist Kerentanan Web · Detail Penilaian
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {selectedForm.no_dokumen} — {selectedForm.nama_aplikasi}
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs"
            >
              ← Kembali
            </button>
            <button
              type="button"
              onClick={() => { onClose(); onOpenEdit(selectedForm); }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs"
            >
              <Edit3 size={13} />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => { onClose(); onOpenPrintModal(selectedForm); }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-sm"
            >
              <Printer size={13} />
              <span>Cetak &amp; Ekspor</span>
            </button>
            <button
              type="button"
              onClick={onOpenDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm"
            >
              <Trash2 size={13} />
              <span>Hapus</span>
            </button>
          </div>
        </div>

        <div
          className={`px-6 py-2.5 border-b flex items-center justify-between text-xs font-semibold ${
            isSelesai
              ? "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
              : "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800"
          }`}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} />
            <span>
              <strong>STATUS: {selectedForm.status.toUpperCase()}</strong> – Checklist Penilaian Kerentanan Aplikasi Web
            </span>
          </div>
          {renderStatusBadge(selectedForm.status)}
        </div>

        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50 dark:bg-slate-950/40">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <KerentananWebDetailMetadataCard selectedForm={selectedForm} />
            <KerentananWebDetailChecklistTable selectedForm={selectedForm} />
          </div>
        </div>
      </div>
    </div>
  );
}
