"use client";

import * as React from "react";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";

export interface ServiceStatusPillProps {
  enabled: boolean;
  updating?: boolean;
  label: string;
  onClick: () => void;
}

/** Molecule: pill Aktif/Nonaktif yang bisa diklik untuk toggle layanan. */
export function ServiceStatusPill({
  enabled,
  updating = false,
  label,
  onClick,
}: ServiceStatusPillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={updating}
      aria-pressed={enabled}
      aria-label={`${label}: ${enabled ? "Aktif" : "Nonaktif"}`}
      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-[11px] font-bold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] ${
        enabled
          ? "border-[#BBF7D0] bg-[#E7F6EE] text-[#006B37] hover:bg-[#D1FAE5]"
          : "border-[#CBD5E1] bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
      }`}
    >
      {updating ? (
        <RefreshCw size={12} aria-hidden="true" className="animate-spin" />
      ) : enabled ? (
        <CheckCircle2 size={13} aria-hidden="true" />
      ) : (
        <XCircle size={13} aria-hidden="true" />
      )}
      <span>{enabled ? "Aktif" : "Nonaktif"}</span>
    </button>
  );
}
