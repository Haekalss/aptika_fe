"use client";

import { RefreshCw } from "lucide-react";
import { SmkiLaporanAudit } from "@/services/api";

interface LaporanAuditDeleteModalProps {
  deleteItem: SmkiLaporanAudit | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LaporanAuditDeleteModal({
  deleteItem,
  isDeleting,
  onCancel,
  onConfirm,
}: LaporanAuditDeleteModalProps) {
  if (!deleteItem) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-6 text-center space-y-5 animate-in zoom-in-95 duration-200">
        <h3 className="text-base font-bold text-slate-900 leading-snug">
          Hapus Laporan {deleteItem.nomor_laporan}?
        </h3>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="w-24 py-2.5 rounded-xl font-medium text-xs bg-slate-400 hover:bg-slate-500 text-white transition"
          >
            Tidak
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="w-24 py-2.5 rounded-xl font-medium text-xs bg-[#e11d48] hover:bg-rose-700 text-white transition flex items-center justify-center gap-1.5"
          >
            {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : "Ya"}
          </button>
        </div>
      </div>
    </div>
  );
}
