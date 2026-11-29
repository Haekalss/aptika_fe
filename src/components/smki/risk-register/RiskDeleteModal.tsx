import { Trash2 } from "lucide-react";
import type { SmkiFr002RisikoItem } from "@/services/api";

interface RiskDeleteModalProps {
  target: SmkiFr002RisikoItem;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function RiskDeleteModal({
  target,
  deleting,
  onCancel,
  onConfirm,
}: RiskDeleteModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            <Trash2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Hapus Data Risiko?
            </h3>
            <p className="text-xs text-slate-500">
              Aksi ini akan memindahkan data risiko ke arsip soft delete.
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
          Aset: <strong>{target.nama_aset_proses}</strong>
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="flex items-center gap-1.5 rounded-xl bg-rose-600 text-white px-5 py-2 text-xs font-bold hover:bg-rose-700 transition"
          >
            {deleting ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
