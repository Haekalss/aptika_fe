"use client";

import React from "react";
import { Trash2, Loader2 } from "lucide-react";
import { SmkiNotulenData } from "@/services/api";

interface NotulenDeleteModalProps {
  isOpen: boolean;
  deletingItem: SmkiNotulenData | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function NotulenDeleteModal({
  isOpen,
  deletingItem,
  isDeleting,
  onClose,
  onConfirm,
}: NotulenDeleteModalProps) {
  if (!isOpen || !deletingItem) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 p-6 shadow-xl text-left">
        <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-4">
          <Trash2 size={24} />
        </div>

        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1.5">
          Hapus Notulen Rapat?
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
          Apakah Anda yakin ingin menghapus notulen dengan nomor{" "}
          <strong className="text-slate-800 dark:text-white font-mono">{deletingItem.nomor_notulen}</strong> (
          {deletingItem.judul_rapat})? Data yang dihapus tidak dapat dipulihkan kembali.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-all"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-all inline-flex items-center gap-1.5"
          >
            {isDeleting && <Loader2 size={14} className="animate-spin" />}
            <span>{isDeleting ? "Menghapus..." : "Ya, Hapus Notulen"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
