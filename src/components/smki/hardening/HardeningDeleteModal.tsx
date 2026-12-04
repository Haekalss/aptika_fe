"use client";

import { Trash2 } from "lucide-react";
import { SmkiFormulirHardening } from "@/services/api";

interface HardeningDeleteModalProps {
  isOpen: boolean;
  selectedForm: SmkiFormulirHardening | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function HardeningDeleteModal({
  isOpen,
  selectedForm,
  isSubmitting,
  onClose,
  onConfirm,
}: HardeningDeleteModalProps) {
  if (!isOpen || !selectedForm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/50 flex items-center justify-center mx-auto">
          <Trash2 size={22} className="text-red-600" />
        </div>
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
          Hapus Formulir Hardening?
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Data formulir <strong className="text-slate-800 dark:text-white">{selectedForm.no_dokumen}</strong> akan dihapus permanen dan tidak dapat dikembalikan.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            id="btn-batal-hapus"
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors"
          >
            Batal
          </button>
          <button
            id="btn-konfirmasi-hapus"
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors shadow-md shadow-red-500/20 disabled:opacity-50"
          >
            {isSubmitting ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}