"use client";

import { Trash2 } from "lucide-react";
import { SmkiFr042Rekomendasi } from "@/services/api";

interface Props {
  isOpen: boolean;
  selectedForm: SmkiFr042Rekomendasi | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function Fr042DeleteModal({ isOpen, selectedForm, isSubmitting, onClose, onConfirm }: Props) {
  if (!isOpen || !selectedForm) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto"><Trash2 size={22} className="text-red-600" /></div>
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Hapus Formulir FR-042?</h3>
        <p className="text-xs text-slate-500">Data <strong>{selectedForm.no_dokumen}</strong> ({selectedForm.nama_aplikasi}) akan dihapus.</p>
        <div className="flex justify-center gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-6 py-2 rounded-xl bg-slate-100 font-bold text-xs">Batal</button>
          <button type="button" disabled={isSubmitting} onClick={onConfirm} className="px-6 py-2 rounded-xl bg-red-600 text-white font-bold text-xs disabled:opacity-50">
            {isSubmitting ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
