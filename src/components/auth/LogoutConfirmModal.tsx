"use client";

import React, { useEffect } from "react";
import { LogOut, X } from "lucide-react";

interface LogoutConfirmModalProps {
  isOpen: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LogoutConfirmModal({
  isOpen,
  loading = false,
  onCancel,
  onConfirm,
}: LogoutConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, loading, onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-labelledby="logout-modal-title"
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px] transition-opacity duration-200 ease-out ${
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
      onClick={() => {
        if (isOpen && !loading) onCancel();
      }}
    >
      <div
        className={`w-full max-w-[380px] bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_24px_60px_rgba(15,23,42,0.22)] p-6 text-[#0F172A] transition-all duration-200 ease-out ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-2"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
            <LogOut size={20} aria-hidden="true" />
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Tutup konfirmasi keluar"
            className="w-8 h-8 rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] flex items-center justify-center cursor-pointer disabled:opacity-50"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <h2
          id="logout-modal-title"
          className="text-base font-extrabold text-[#0F172A] mt-4"
        >
          Keluar dari APTIKA Tools?
        </h2>
        <p className="text-xs text-[#64748B] leading-relaxed mt-1.5">
          Sesi kerja Anda akan diakhiri dan Anda perlu masuk kembali untuk mengakses modul layanan.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="h-10 px-4 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            {loading ? "Keluar..." : "Ya, Keluar"}
          </button>
        </div>
      </div>
    </div>
  );
}
