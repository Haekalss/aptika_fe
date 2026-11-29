"use client";

import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastMessage {
  type: "success" | "error";
  text: string;
}

interface LaporanAuditToastProps {
  toastMessage: ToastMessage | null;
  onClose: () => void;
}

export function LaporanAuditToast({ toastMessage, onClose }: LaporanAuditToastProps) {
  if (!toastMessage) return null;

  const isSuccess = toastMessage.type === "success";
  const colorClass = isSuccess
    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
    : "bg-rose-50 text-rose-800 border-rose-300";

  return (
    <div
      className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${colorClass}`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
      ) : (
        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
      )}
      <span>{toastMessage.text}</span>
      <button
        onClick={onClose}
        className="text-slate-400 hover:text-slate-600 ml-2"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
