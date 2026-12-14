"use client";

import { CustomSelect } from "@/components/ui/CustomSelect";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { DashboardWorkbench } from "@/components/dashboard/workbench";
import { DashboardHero } from "@/components/dashboard/DashboardHero";
import { DashboardKpiGrid } from "@/components/dashboard/DashboardKpiGrid";
import { DashboardActivityPanel } from "@/components/dashboard/DashboardActivityPanel";
import { DashboardTrendPanel } from "@/components/dashboard/DashboardTrendPanel";
import { DashboardQuickAccessPanel } from "@/components/dashboard/DashboardQuickAccessPanel";
import { DashboardOverviewTemplate } from "@/components/dashboard/DashboardOverviewTemplate";
import { useDashboardPage } from "@/components/dashboard/useDashboardPage";

export default function Homepage() {
  const {
    router,
    identity,
    openMobileRail,
    selectedBidangId,
    setSelectedBidangId,
    matrixLoading,
    bidangOptions,
    allAllowedCards,
    kpiCards,
    recentItems,
    itemsByDomain,
    counts,
    weeklySeries,
    feedLoading,
    feedError,
    heroQuery,
    setHeroQuery,
    showWorkbench,
    setShowWorkbench,
    refresh,
    isInitialLoading,
  } = useDashboardPage();

  const {
    isSuperAdmin,
    isAdmin,
    fullName,
    firstName,
    roleLabel,
    unitName,
    avatarUrl,
  } = identity;

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-[#0E2454]">
      <DashboardTopBar
        title="Dashboard"
        fullName={fullName}
        roleLabel={roleLabel}
        unitName={unitName}
        avatarUrl={avatarUrl}
        isAdmin={isAdmin}
        isSuperAdmin={isSuperAdmin}
        showSearch={false}
        selectedBidangId={selectedBidangId}
        bidangOptions={bidangOptions}
        matrixLoading={matrixLoading}
        onBidangChange={setSelectedBidangId}
        feedLoading={feedLoading}
        onRefresh={refresh}
        onOpenMobileRail={openMobileRail}
        onOpenProfile={() => router.push("/profile")}
      />

      <div className="flex-1 min-w-0 bg-[#EEF2F7] lg:rounded-tl-[24px] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
        <main className="px-4 sm:px-6 lg:px-7 py-6 space-y-5 max-w-[1360px] w-full mx-auto">
          {isSuperAdmin && (
            <div className="xl:hidden max-w-xs">
              <CustomSelect
                id="mobile-bidang-select"
                value={selectedBidangId}
                disabled={matrixLoading}
                options={bidangOptions}
                onChange={setSelectedBidangId}
              />
            </div>
          )}

          {feedError && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>{feedError}</span>
                <button
                  type="button"
                  onClick={refresh}
                  className="min-h-[32px] rounded-lg bg-[#B91C1C] px-3 font-bold text-white transition-colors hover:bg-[#991B1B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] focus-visible:ring-offset-2"
                >
                  Coba Muat Ulang
                </button>
              </div>
            </div>
          )}

          <DashboardOverviewTemplate
            hero={
              <DashboardHero
                name={firstName || "Staf Aptika"}
                cards={allAllowedCards}
                query={heroQuery}
                onQueryChange={setHeroQuery}
                onNavigate={(path) => router.push(path)}
              />
            }
            kpis={
              <DashboardKpiGrid
                cards={kpiCards}
                loading={isInitialLoading}
                onNavigate={(path) => router.push(path)}
              />
            }
            activity={
              <DashboardActivityPanel
                items={recentItems}
                loading={isInitialLoading}
                onNavigate={(path) => router.push(path)}
                showAllLabel={showWorkbench ? "Tutup Detail" : "Lihat Semua"}
                onShowAll={() => setShowWorkbench((open) => !open)}
              />
            }
            trend={
              <DashboardTrendPanel
                series={weeklySeries}
                loading={isInitialLoading}
              />
            }
            quickAccess={
              <DashboardQuickAccessPanel
                cards={allAllowedCards}
                onNavigate={(path) => router.push(path)}
              />
            }
            extra={
              showWorkbench ? (
                <DashboardWorkbench
                  itemsByDomain={itemsByDomain}
                  counts={counts}
                  loading={isInitialLoading}
                  error={feedError}
                  onRetry={refresh}
                  onNavigate={(path) => router.push(path)}
                />
              ) : null
            }
          />
        </main>
      </div>
    </div>
  );
}
