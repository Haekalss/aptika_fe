"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import {
  AdminActivityPanel,
  AdminBidangNotice,
  AdminHero,
  AdminKpiGrid,
  AdminOverviewTemplate,
  AdminQuickAccessPanel,
  AdminTrendPanel,
  AuditLogDetailModal,
  AuditLogWorkbench,
  StatsErrorCard,
  useAdminDashboardPage,
} from "@/components/admin";

export default function AdminDashboardPage() {
  const router = useRouter();
  const {
    isSuperAdmin,
    fullName,
    heroQuery,
    setHeroQuery,
    showWorkbench,
    setShowWorkbench,
    statsLoading,
    statsError,
    handleRefreshStats,
    perBidangList,
    kpiCards,
    quickItems,
    logs,
    logsLoading,
    logsError,
    handleRefreshLogs,
    search,
    updateSearch,
    clearSearch,
    actionFilter,
    updateActionFilter,
    currentPage,
    lastPage,
    goPrevPage,
    goNextPage,
    selectedLog,
    setSelectedLog,
    activeTab,
    setActiveTab,
  } = useAdminDashboardPage();

  const navigate = (path: string) => router.push(path);

  return (
    <>
      <AdminOverviewTemplate
        hero={
          <AdminHero
            name={fullName || "Admin Aptika"}
            items={quickItems}
            query={heroQuery}
            onQueryChange={setHeroQuery}
            onNavigate={navigate}
          />
        }
        kpis={
          <AdminKpiGrid
            cards={kpiCards}
            loading={statsLoading}
            onNavigate={navigate}
          />
        }
        activity={
          <AdminActivityPanel
            logs={logs}
            loading={logsLoading}
            onNavigate={navigate}
            showAllLabel={showWorkbench ? "Tutup Detail" : "Lihat Semua"}
            onShowAll={() => setShowWorkbench((open) => !open)}
          />
        }
        trend={<AdminTrendPanel logs={logs} loading={logsLoading} />}
        quickAccess={
          <AdminQuickAccessPanel items={quickItems} onNavigate={navigate} />
        }
        extra={
          <>
            {statsError && (
              <StatsErrorCard
                message={statsError}
                onRetry={handleRefreshStats}
              />
            )}

            {showWorkbench || !isSuperAdmin ? (
              isSuperAdmin ? (
                <AuditLogWorkbench
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  perBidangList={perBidangList}
                  statsLoading={statsLoading}
                  onRefreshStats={handleRefreshStats}
                  logs={logs}
                  logsLoading={logsLoading}
                  logsError={logsError}
                  onRefreshLogs={handleRefreshLogs}
                  search={search}
                  onSearchChange={updateSearch}
                  onClearSearch={clearSearch}
                  actionFilter={actionFilter}
                  onActionFilterChange={updateActionFilter}
                  currentPage={currentPage}
                  lastPage={lastPage}
                  onPrevPage={goPrevPage}
                  onNextPage={goNextPage}
                  onSelectLog={setSelectedLog}
                />
              ) : (
                <AdminBidangNotice />
              )
            ) : null}
          </>
        }
      />

      {selectedLog && (
        <AuditLogDetailModal
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </>
  );
}
