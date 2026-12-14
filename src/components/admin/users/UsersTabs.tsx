"use client";

import * as React from "react";
import { Users, Wifi } from "lucide-react";

export type AdminUsersTab = "users" | "sessions";

export interface UsersTabsProps {
  activeTab: AdminUsersTab;
  userCount: number;
  isSuperAdmin: boolean;
  onSelect: (tab: AdminUsersTab) => void;
}

/** Molecule: tab Daftar Pengguna / Sesi Aktif bergaya navbar admin. */
export function UsersTabs({
  activeTab,
  userCount,
  isSuperAdmin,
  onSelect,
}: UsersTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Kategori Manajemen Pengguna"
      className="bg-[#F8FAFC]/70 px-4 sm:px-5 border-b border-[#DCE4F0] flex flex-wrap items-center gap-x-1 gap-y-1 dark:bg-white/5 dark:border-[#243A5E]"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "users"}
        onClick={() => onSelect("users")}
        className={`relative min-h-[42px] px-3 py-2 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
          activeTab === "users"
            ? "text-[#0E2454] dark:text-white"
            : "text-[#526077] hover:text-[#0E2454] dark:text-slate-400"
        }`}
      >
        <Users
          size={14}
          aria-hidden="true"
          className={activeTab === "users" ? "text-[#1B3B82]" : "text-[#64748B]"}
        />
        <span>Daftar Pengguna</span>
        <span
          className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
            activeTab === "users"
              ? "bg-[#0E2454] text-white"
              : "bg-[#E2E8F0] text-[#334155]"
          }`}
        >
          {userCount}
        </span>
        {activeTab === "users" && (
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-[#0E2454]"
          />
        )}
      </button>

      {isSuperAdmin && (
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "sessions"}
          onClick={() => onSelect("sessions")}
          className={`relative min-h-[42px] px-3 py-2 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
            activeTab === "sessions"
              ? "text-[#0E2454] dark:text-white"
              : "text-[#526077] hover:text-[#0E2454] dark:text-slate-400"
          }`}
        >
          <Wifi
            size={14}
            aria-hidden="true"
            className={
              activeTab === "sessions" ? "text-[#1B3B82]" : "text-[#64748B]"
            }
          />
          <span>Sesi Aktif</span>
          {activeTab === "sessions" && (
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-[#0E2454]"
            />
          )}
        </button>
      )}
    </div>
  );
}
