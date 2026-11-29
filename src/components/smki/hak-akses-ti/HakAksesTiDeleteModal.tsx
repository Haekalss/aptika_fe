"use client";

import React from "react";
import { Trash2, Loader2 } from "lucide-react";
import { HakAksesTiItem } from "@/services/api";

interface Props {
  deleteTarget: HakAksesTiItem | null;
  deleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function HakAksesTiDeleteModal({
  deleteTarget,
  deleting,
  onClose,
  onConfirm,
}: Props) {
  if (!deleteTarget) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm p-6">
        <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center mx-auto mb-4">
          <Trash2 size={22} className="text-rose-600" />
        </div>
        <h3 className="text-base font-extrabold text-slate-800 dark:text-white text-center">Hapus Formulir Hak Akses?</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-2 leading-relaxed">
          Formulir <strong>{deleteTarget.nomor_request}</strong> atas nama <strong>{deleteTarget.nama_pemohon}</strong> akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="flex items-center gap-2.5 mt-6">
          <button onClick={onClose} disabled={deleting} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50">
            Batal
          </button>
          <button onClick={onConfirm} disabled={deleting} className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-50">
            {deleting && <Loader2 size={14} className="animate-spin" />} Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
