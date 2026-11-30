"use client";

import React from "react";
import { Trash2, Loader2 } from "lucide-react";

interface SoftwareStandarDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemLabel: string;
  deleting: boolean;
  onConfirmDelete: () => void;
}

export function SoftwareStandarDeleteModal({
  isOpen,
  onClose,
  itemLabel,
  deleting,
  onConfirmDelete,
}: SoftwareStandarDeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden p-6 flex flex-col items-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-4">
          <Trash2 size={28} />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1">
          Hapus Data Software Standar?
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Apakah Anda yakin ingin menghapus{" "}
          <strong className="text-slate-700 dark:text-slate-200">{itemLabel}</strong> dari daftar
          inventaris resmi SMKI?
        </p>
        <div className="flex items-center justify-center gap-3 w-full">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 transition-all"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirmDelete}
            disabled={deleting}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-500/20 transition-all disabled:opacity-50 cursor-pointer"
          >
            {deleting && <Loader2 size={14} className="animate-spin" />}
            <span>Ya, Hapus Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}
