import * as React from "react";
import { Eye } from "lucide-react";

import type { AdminAuditEntry } from "../adminTypes";
import { actionBadgeClass } from "./auditLogConfig";

export interface AuditLogTableProps {
  logs: AdminAuditEntry[];
  loading: boolean;
  search: string;
  actionFilter: string;
  onSelect: (log: AdminAuditEntry) => void;
}

const HEADERS = ["Waktu", "Admin", "Aksi", "Keterangan", "IP Address"];

/** Organism: tabel audit trail log administrator. */
export function AuditLogTable({
  logs,
  loading,
  search,
  actionFilter,
  onSelect,
}: AuditLogTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-left text-[#526077]">
            {HEADERS.map((header) => (
              <th
                key={header}
                className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider"
              >
                {header}
              </th>
            ))}
            <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider">
              Detail
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F5F9]">
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <tr key={index}>
                <td colSpan={6} className="px-5 py-3.5">
                  <div className="h-5 animate-pulse rounded-lg bg-[#F1F5F9]" />
                </td>
              </tr>
            ))
          ) : logs.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-5 py-14 text-center text-[#526077]">
                <p className="text-sm font-bold text-[#0E2454]">
                  Belum ada riwayat aktivitas
                </p>
                <p className="mt-1 text-xs text-[#526077]">
                  {search || actionFilter
                    ? "Tidak ada log yang cocok dengan pencarian atau filter aksi saat ini."
                    : "Aktivitas perubahan sistem oleh administrator akan tercatat otomatis di sini."}
                </p>
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr
                key={log.id}
                className="transition-colors hover:bg-[#F8FAFC]"
              >
                <td className="whitespace-nowrap px-5 py-3.5 text-[#526077] tabular-nums">
                  {new Date(log.created_at).toLocaleString("id-ID", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </td>
                <td className="px-5 py-3.5">
                  <p className="font-bold text-[#0F172A]">
                    {log.causer?.name ?? "-"}
                  </p>
                  <p className="text-[11px] text-[#526077]">
                    {log.causer?.email ?? "-"}
                  </p>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${actionBadgeClass(
                      log.action
                    )}`}
                  >
                    {log.action.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="max-w-xs px-5 py-3.5 text-[#334155]">
                  <p className="truncate font-medium">{log.description || "-"}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-[#526077]">
                  {log.ip_address || "-"}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onSelect(log)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#EEF3FA] px-3 text-[11px] font-bold text-[#0E2454] transition-colors hover:bg-[#0E2454] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
                  >
                    <Eye size={13} aria-hidden="true" />
                    <span>Detail</span>
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
