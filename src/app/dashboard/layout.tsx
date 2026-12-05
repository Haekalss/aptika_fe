"use client";

import React, { useMemo, useSyncExternalStore } from "react";
import { runGuardedNavigation } from "@/utils/guardedNavigation";

const subscribe = () => () => {};

// Returns the impersonated user's raw JSON only while an admin backup token exists.
const getImpersonatedUserSnapshot = (): string | null => {
  const backupToken = localStorage.getItem("admin_token_backup");
  const userStr = localStorage.getItem("user");
  return backupToken && userStr ? userStr : null;
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const impersonatedRaw = useSyncExternalStore(
    subscribe,
    getImpersonatedUserSnapshot,
    () => null
  );

  const impersonatedName = useMemo(() => {
    if (!impersonatedRaw) return "";
    try {
      return JSON.parse(impersonatedRaw).name || "Pengguna";
    } catch {
      return "Pengguna";
    }
  }, [impersonatedRaw]);

  const isImpersonating = impersonatedRaw !== null;

  const handleStopImpersonation = () =>
    runGuardedNavigation(() => {
      const adminToken = localStorage.getItem("admin_token_backup");
      const adminUser = localStorage.getItem("admin_user_backup");
      if (adminToken) localStorage.setItem("token", adminToken);
      if (adminUser) localStorage.setItem("user", adminUser);
      localStorage.removeItem("admin_token_backup");
      localStorage.removeItem("admin_user_backup");
      localStorage.removeItem("impersonating_user_id");
      window.location.href = "/admin/users";
    });

  return (
    <div className="min-h-dvh w-full flex flex-col bg-[#F3F6FA] text-[#0F172A]">
      {isImpersonating && (
        <div className="bg-[#B45309] text-white px-4 py-2 text-xs font-bold flex shrink-0 items-center justify-between relative z-50">
          <div className="flex items-center gap-2">
            <span className="bg-white text-[#92400E] px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-extrabold">
              Mode Simulasi
            </span>
            <span>
              Anda sedang melihat sistem sebagai <strong>{impersonatedName}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={handleStopImpersonation}
            className="bg-white/20 hover:bg-white/30 text-white border border-white/40 px-3 min-h-[36px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            ← Kembali ke Admin Panel
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
