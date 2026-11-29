"use client";

import React from "react";
import { Save, Loader2 } from "lucide-react";

interface NotulenConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  submitting: boolean;
  title: string;
  description: React.ReactNode;
  confirmText: string;
  loadingText: string;
  accentColor?: "blue" | "emerald";
}

export function NotulenConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  submitting,
  title,
  description,
  confirmText,
  loadingText,
  accentColor = "blue",
}: NotulenConfirmModalProps) {
  if (!isOpen) return null;

  const iconBg =
    accentColor === "emerald"
      ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400"
      : "bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400";

  const btnBg =
    accentColor === "emerald"
      ? "bg-emerald-600 hover:bg-emerald-700"
      : "bg-blue-600 hover:bg-blue-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 p-6 shadow-xl text-left">
        <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${iconBg}`}>
          <Save size={24} />
        </div>

        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1.5">{title}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
          {description}
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-all"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-xl transition-all inline-flex items-center gap-1.5 ${btnBg}`}
          >
            {submitting && <Loader2 size={14} className="animate-spin" />}
            <span>{submitting ? loadingText : confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
