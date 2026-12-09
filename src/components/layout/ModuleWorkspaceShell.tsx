"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { usePersistentShell } from "@/components/layout/PersistentAppShell";

export interface ModuleWorkspaceShellProps {
  title: string;
  subtitle?: string;
  isPrintPage?: boolean;
  children: React.ReactNode;
}

export function ModuleWorkspaceShell({
  title,
  subtitle,
  isPrintPage = false,
  children,
}: ModuleWorkspaceShellProps) {
  const router = useRouter();
  const { openMobileRail } = usePersistentShell();
  const { isAdmin, fullName, roleLabel, unitName, avatarUrl } =
    useSessionIdentity({ autoFetch: true });

  if (isPrintPage) {
    return (
      <>
        <style>{`
          @media print {
            .no-print { display: none !important; }
            .print-area {
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
              overflow: visible !important;
            }
          }
        `}</style>
        <main className="print-area min-h-screen bg-white">{children}</main>
      </>
    );
  }

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-[#0E2454] text-[#0F172A]">
      <DashboardTopBar
        title={title}
        subtitle={subtitle}
        fullName={fullName}
        roleLabel={roleLabel}
        unitName={unitName}
        avatarUrl={avatarUrl}
        isAdmin={isAdmin}
        showSearch={false}
        showRefresh={false}
        onOpenMobileRail={openMobileRail}
        onOpenProfile={() => router.push("/profile")}
      />

      <div className="flex-1 min-w-0 bg-[#EEF2F7] lg:rounded-tl-[24px] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
        <main className="px-4 sm:px-6 lg:px-7 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
