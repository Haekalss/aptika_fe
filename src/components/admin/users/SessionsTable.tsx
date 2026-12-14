"use client";

import * as React from "react";
import { AlertCircle, RefreshCw, Wifi, WifiOff } from "lucide-react";

import type { AdminSession } from "../adminTypes";

export interface SessionsTableProps {
  sessions: AdminSession[];
  loading?: boolean;
  error?: string | null;
  onRefresh: () => void;
  onForceLogout: (tokenId: number) => void;
}

/** Organism: tabel sesi login aktif (Super Admin). */
export function SessionsTable({
  sessions,
  loading = false,
  error = null,
  onRefresh,
  onForceLogout,
}: SessionsTableProps) {
  return (
    <>
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#F1F5F9] flex items-center justify-between gap-3 dark:border-[#243A5E]">
        <p className="text-xs font-medium text-[#526077]">
          Daftar token Sanctum aktif untuk seluruh pengguna yang sedang masuk.
        </p>
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Muat ulang sesi aktif"
          title="Muat ulang sesi aktif"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FA] border border-[#DCE4F0] text-[#0E2454] cursor-pointer transition-colors dark:bg-[#0D1D36] dark:border-[#243A5E] dark:text-white"
        >
          <RefreshCw
            size={14}
            aria-hidden="true"
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {error ? (
        <div className="px-5 py-12 text-center space-y-3">
          <AlertCircle
            size={24}
            aria-hidden="true"
            className="mx-auto text-[#B91C1C]"
          />
          <p className="text-xs font-semibold text-[#991B1B]">{error}</p>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold cursor-pointer transition-colors"
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#526077] text-left dark:border-[#243A5E] dark:bg-white/5">
                {["Pengguna", "Email", "Terakhir Aktif", "Login Pada"].map(
                  (label) => (
                    <th
                      key={label}
                      className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider"
                    >
                      {label}
                    </th>
                  )
                )}
                <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#243A5E]">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={index}>
                    <td colSpan={5} className="px-5 py-3.5">
                      <div className="h-5 animate-pulse rounded-lg bg-[#F1F5F9]" />
                    </td>
                  </tr>
                ))
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center text-[#526077]">
                    <WifiOff
                      size={24}
                      aria-hidden="true"
                      className="mx-auto mb-2 text-[#94A3B8]"
                    />
                    <p className="text-sm font-bold text-[#0E2454] dark:text-white">
                      Tidak ada sesi aktif saat ini
                    </p>
                  </td>
                </tr>
              ) : (
                sessions.map((session) => (
                  <tr
                    key={session.token_id}
                    className="hover:bg-[#F8FAFC] transition-colors dark:hover:bg-white/5"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Wifi
                          size={13}
                          aria-hidden="true"
                          className="shrink-0 text-[#006B37]"
                        />
                        <span className="font-bold text-[#0F172A] dark:text-white">
                          {session.user_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#526077]">
                      {session.user_email}
                    </td>
                    <td className="px-5 py-3.5 text-[#526077] tabular-nums">
                      {session.last_used_at
                        ? new Date(session.last_used_at).toLocaleString(
                            "id-ID",
                            { dateStyle: "short", timeStyle: "short" }
                          )
                        : "-"}
                    </td>
                    <td className="px-5 py-3.5 text-[#526077] tabular-nums">
                      {new Date(session.created_at).toLocaleString("id-ID", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onForceLogout(session.token_id)}
                        className="inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 text-[11px] font-bold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] cursor-pointer"
                      >
                        <WifiOff size={12} aria-hidden="true" />
                        <span>Force Logout</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
