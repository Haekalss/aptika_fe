"use client";

import * as React from "react";
import { Clock, Info, Monitor, ShieldCheck, User, X } from "lucide-react";

import type { AdminAuditEntry } from "../adminTypes";
import { actionBadgeClass } from "./auditLogConfig";
import { AuditPayloadBlock } from "./AuditPayloadBlock";

export interface AuditLogDetailModalProps {
  log: AdminAuditEntry;
  onClose: () => void;
}

const META_CARD =
  "flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5";
const META_LABEL =
  "text-[10px] font-bold uppercase tracking-wider text-[#526077]";
const META_ICON = "mt-0.5 shrink-0 text-[#1B3B82]";

/** Organism: modal detail satu entri audit log. */
export function AuditLogDetailModal({ log, onClose }: AuditLogDetailModalProps) {
  const hasOldValues = Boolean(
    log.old_values && Object.keys(log.old_values).length > 0
  );
  const hasNewValues = Boolean(
    log.new_values && Object.keys(log.new_values).length > 0
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-log-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2454]/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#0E2454] px-6 py-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/12">
              <Info size={16} aria-hidden="true" className="text-[#FACC15]" />
            </span>
            <div className="min-w-0">
              <h2
                id="audit-log-modal-title"
                className="truncate text-sm font-extrabold text-white"
              >
                Detail Log #{log.id}
              </h2>
              <p className="text-[11px] text-[#CBD5E1]">
                Riwayat aktivitas administrator
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail log"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[72vh] space-y-4 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className={META_CARD}>
              <Clock size={15} aria-hidden="true" className={META_ICON} />
              <div>
                <p className={META_LABEL}>Waktu</p>
                <p className="mt-0.5 text-xs font-semibold text-[#0F172A] tabular-nums">
                  {new Date(log.created_at).toLocaleString("id-ID", {
                    dateStyle: "long",
                    timeStyle: "medium",
                  })}
                </p>
              </div>
            </div>

            <div className={META_CARD}>
              <Monitor size={15} aria-hidden="true" className={META_ICON} />
              <div>
                <p className={META_LABEL}>IP Address</p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-[#0F172A]">
                  {log.ip_address || "-"}
                </p>
              </div>
            </div>

            <div className={META_CARD}>
              <User size={15} aria-hidden="true" className={META_ICON} />
              <div className="min-w-0">
                <p className={META_LABEL}>Admin</p>
                <p className="mt-0.5 truncate text-xs font-bold text-[#0F172A]">
                  {log.causer?.name ?? "-"}
                </p>
                <p className="truncate text-[11px] text-[#526077]">
                  {log.causer?.email ?? "-"}
                </p>
              </div>
            </div>

            <div className={META_CARD}>
              <ShieldCheck size={15} aria-hidden="true" className={META_ICON} />
              <div>
                <p className={`${META_LABEL} mb-1`}>Jenis Aksi</p>
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${actionBadgeClass(
                    log.action
                  )}`}
                >
                  {log.action.replace(/_/g, " ")}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className={`${META_LABEL} mb-1.5`}>Keterangan</p>
            <p className="text-xs font-medium leading-relaxed text-[#0F172A]">
              {log.description || "-"}
            </p>
          </div>

          {log.old_values && hasOldValues && (
            <AuditPayloadBlock
              label="Nilai Sebelum Perubahan"
              values={log.old_values}
              tone="before"
            />
          )}

          {log.new_values && hasNewValues && (
            <AuditPayloadBlock
              label="Nilai Sesudah Perubahan"
              values={log.new_values}
              tone="after"
            />
          )}

          {!hasOldValues && !hasNewValues && (
            <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <Info
                size={15}
                aria-hidden="true"
                className="shrink-0 text-[#526077]"
              />
              <p className="text-xs text-[#526077]">
                Tidak ada payload perubahan data yang tersimpan untuk log audit
                ini.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl bg-[#0E2454] px-5 text-xs font-bold text-white transition-colors hover:bg-[#1B3B82] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
