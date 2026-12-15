"use client";

import * as React from "react";
import { Eye } from "lucide-react";

import type { AdminUser } from "../adminTypes";

export interface ImpersonateUserModalProps {
  target: AdminUser;
  onClose: () => void;
  onConfirm: (target: AdminUser) => void;
}

/** Organism: modal konfirmasi impersonasi pengguna. */
export function ImpersonateUserModal({
  target,
  onClose,
  onConfirm,
}: ImpersonateUserModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="impersonate-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2454]/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 bg-[#0E2454] px-5 py-4 text-white">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/12">
            <Eye size={17} aria-hidden="true" className="text-[#FACC15]" />
          </span>
          <div>
            <h2
              id="impersonate-modal-title"
              className="text-sm font-extrabold text-white"
            >
              Mulai Impersonasi
            </h2>
            <p className="text-[11px] text-[#CBD5E1]">
              Masuk sebagai pengguna terpilih
            </p>
          </div>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <p className="text-xs text-[#334155]">
              <strong className="text-[#0E2454]">{target.name}</strong> (
              {target.email})
              {target.bidang ? `, Bidang ${target.bidang.name}` : ""}
            </p>
            <p className="mt-1.5 text-[11px] font-semibold text-[#075985]">
              Token impersonasi berlaku selama 2 jam.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] flex-1 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#334155] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => onConfirm(target)}
              className="min-h-[42px] flex-1 rounded-xl bg-[#0E2454] text-xs font-bold text-white transition-colors hover:bg-[#1B3B82] cursor-pointer"
            >
              Mulai Impersonasi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
