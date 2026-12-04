import React from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { ScreeningKaryawanItem } from "@/services/api";

interface ScreeningDeleteModalProps {
  item: ScreeningKaryawanItem | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ScreeningDeleteModal({
  item,
  isDeleting,
  onCancel,
  onConfirm,
}: ScreeningDeleteModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 text-center shadow-xl border border-slate-200 dark:border-slate-800">
        <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-900/50 flex items-center justify-center text-rose-500 mx-auto mb-4">
          <AlertCircle size={32} />
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
          Hapus Data Screening?
        </h3>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
          Data screening karyawan atas nama{" "}
          <strong className="text-slate-800 dark:text-slate-200">{item.nama_karyawan}</strong>{" "}
          akan dihapus dari sistem. Apakah Anda yakin ingin melanjutkan?
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white shadow-sm flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            {isDeleting && <Loader2 size={14} className="animate-spin" />}
            <span>Ya, Hapus</span>
          </button>
        </div>
      </div>
    </div>
  );
}
