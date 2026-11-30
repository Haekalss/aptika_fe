"use client";

import React from "react";
import { Trash2, Loader2 } from "lucide-react";

interface BeritaAcaraDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemLabel: string;
  deleting: boolean;
  onConfirmDelete: () => void;
}

export function BeritaAcaraDeleteModal({
  isOpen,
  onClose,
  itemLabel,
  deleting,
  onConfirmDelete,
}: BeritaAcaraDeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 flex items-center justify-center text-rose-600 dark:text-rose-400 mx-auto mb-4">
          <Trash2 size={24} />
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
          Hapus Data Berita Acara
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
          Apakah anda yakin ingin menghapus data berita acara{" "}
          <strong className="text-slate-900 dark:text-white font-bold">{itemLabel}</strong>? Seluruh
          rincian media terkait akan terhapus.
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="flex-1 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-300 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirmDelete}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white shadow-sm transition-all"
          >
            {deleting ? <Loader2 size={14} className="animate-spin" /> : null}
            <span>Ya, Hapus</span>
          </button>
        </div>
      </div>
    </div>
  );
}
