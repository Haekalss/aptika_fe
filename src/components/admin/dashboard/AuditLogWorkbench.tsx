"use client";

import * as React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

import { SurfaceCard } from "@/components/atomic";
import type { AdminAuditEntry, AdminStats } from "../adminTypes";
import { AuditLogPagination } from "./AuditLogPagination";
import { AuditLogTable } from "./AuditLogTable";
import { AuditLogToolbar } from "./AuditLogToolbar";
import { BidangStatsTable } from "./BidangStatsTable";
import { WorkbenchTabs } from "./WorkbenchTabs";
import type { AdminWorkbenchTab } from "./auditLogConfig";

export interface AuditLogWorkbenchProps {
  activeTab: AdminWorkbenchTab;
  onTabChange: (tab: AdminWorkbenchTab) => void;
  perBidangList: NonNullable<AdminStats["per_bidang"]>;
  statsLoading: boolean;
  onRefreshStats: () => void;
  logs: AdminAuditEntry[];
  logsLoading: boolean;
  logsError: string | null;
  onRefreshLogs: () => void;
  search: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  actionFilter: string;
  onActionFilterChange: (value: string) => void;
  currentPage: number;
  lastPage: number;
  onPrevPage: () => void;
  onNextPage: () => void;
  onSelectLog: (log: AdminAuditEntry) => void;
}

/** Organism: workbench pengawasan sistem (audit trail + statistik bidang). */
export function AuditLogWorkbench({
  activeTab,
  onTabChange,
  perBidangList,
  statsLoading,
  onRefreshStats,
  logs,
  logsLoading,
  logsError,
  onRefreshLogs,
  search,
  onSearchChange,
  onClearSearch,
  actionFilter,
  onActionFilterChange,
  currentPage,
  lastPage,
  onPrevPage,
  onNextPage,
  onSelectLog,
}: AuditLogWorkbenchProps) {
  return (
    <SurfaceCard
      as="section"
      aria-label="Pengawasan Sistem Administrator"
      className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)]"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[#F1F5F9] px-4 pb-3 pt-4 sm:px-5 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <h1 className="text-sm font-extrabold tracking-tight text-[#0E2454]">
            Pengawasan Sistem
          </h1>
          <p className="mt-0.5 text-[11px] font-medium text-[#526077]">
            Riwayat aktivitas administrator dan sebaran pengguna lintas unit
            kerja
          </p>
        </div>

        <AuditLogToolbar
          activeTab={activeTab}
          search={search}
          onSearchChange={onSearchChange}
          onClearSearch={onClearSearch}
          actionFilter={actionFilter}
          onActionFilterChange={onActionFilterChange}
          logsLoading={logsLoading}
          onRefreshLogs={onRefreshLogs}
          statsLoading={statsLoading}
          onRefreshStats={onRefreshStats}
        />
      </div>

      <WorkbenchTabs
        activeTab={activeTab}
        perBidangCount={perBidangList.length}
        onTabChange={onTabChange}
      />

      {activeTab === "audit" ? (
        logsError ? (
          <div className="space-y-3 px-5 py-12 text-center">
            <AlertCircle
              size={24}
              aria-hidden="true"
              className="mx-auto text-[#B91C1C]"
            />
            <p className="text-xs font-semibold text-[#991B1B]">{logsError}</p>
            <button
              type="button"
              onClick={onRefreshLogs}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0E2454] px-4 text-xs font-bold text-white transition-colors hover:bg-[#1B3B82] cursor-pointer"
            >
              <RefreshCw size={13} aria-hidden="true" />
              <span>Muat Ulang</span>
            </button>
          </div>
        ) : (
          <>
            <AuditLogTable
              logs={logs}
              loading={logsLoading}
              search={search}
              actionFilter={actionFilter}
              onSelect={onSelectLog}
            />
            <AuditLogPagination
              currentPage={currentPage}
              lastPage={lastPage}
              loading={logsLoading}
              onPrev={onPrevPage}
              onNext={onNextPage}
            />
          </>
        )
      ) : (
        <BidangStatsTable rows={perBidangList} loading={statsLoading} />
      )}
    </SurfaceCard>
  );
}
