"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import { api } from "@/services/api";
import {
  ALL_DASHBOARD_CARDS,
  fetchLiveDashboardFeedData,
  type BidangMatrixItem,
  type DashboardCardItem,
  type DashboardDomainCounts,
  type DashboardWorkItem,
  type WeeklyActivityPoint,
  type WorkbenchDomainKey,
} from "@/components/dashboard/dashboardFeedService";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { DashboardWorkbench } from "@/components/dashboard/DashboardWorkbench";
import { DashboardTrendCard } from "@/components/dashboard/DashboardTrendCard";
import { usePersistentShell } from "@/components/layout/PersistentAppShell";

function filterDashboardCards(
  mounted: boolean,
  initialized: boolean,
  servicesCount: number,
  isSuperAdmin: boolean,
  selectedBidangId: string,
  bidangMatrixList: BidangMatrixItem[],
  hasServicePermission: (code: string) => boolean
): DashboardCardItem[] {
  if (!mounted || !initialized) return ALL_DASHBOARD_CARDS;
  if (isSuperAdmin) {
    if (selectedBidangId === "all") return ALL_DASHBOARD_CARDS;
    const targetBidang = bidangMatrixList.find(
      (b) => String(b.bidang_id) === selectedBidangId
    );
    if (!targetBidang) return ALL_DASHBOARD_CARDS;
    return ALL_DASHBOARD_CARDS.filter((card) => {
      if (card.code === "DATA_MASTER" || card.code === "WHATSAPP_BOT") return true;
      const svc = targetBidang.services.find((s) => s.code === card.code);
      return svc ? svc.is_enabled : true;
    });
  }
  if (servicesCount === 0) return ALL_DASHBOARD_CARDS;
  return ALL_DASHBOARD_CARDS.filter(
    (c) =>
      c.code === "DATA_MASTER" ||
      c.code === "WHATSAPP_BOT" ||
      hasServicePermission(c.code)
  );
}

const EMPTY_DOMAIN_ITEMS: Record<WorkbenchDomainKey, DashboardWorkItem[]> = {
  prioritas: [],
  surat: [],
  proyek: [],
  keamanan: [],
  magang: [],
};

export default function Homepage() {
  const router = useRouter();
  const { openMobileRail, setCustomSidebarCards } = usePersistentShell();
  const {
    mounted,
    initialized,
    services,
    isSuperAdmin,
    isAdmin,
    fullName,
    roleLabel,
    unitName,
    avatarUrl,
    hasServicePermission,
  } = useSessionIdentity({ autoFetch: true });

  const [selectedBidangId, setSelectedBidangId] = useState<string>("all");
  const [bidangMatrixList, setBidangMatrixList] = useState<BidangMatrixItem[]>(
    []
  );
  const [matrixLoaded, setMatrixLoaded] = useState(false);
  const matrixLoading = isSuperAdmin && !matrixLoaded;

  const [itemsByDomain, setItemsByDomain] =
    useState<Record<WorkbenchDomainKey, DashboardWorkItem[]>>(
      EMPTY_DOMAIN_ITEMS
    );
  const [weeklySeries, setWeeklySeries] = useState<WeeklyActivityPoint[]>([]);
  const [counts, setCounts] = useState<DashboardDomainCounts>({
    prioritas: 0,
    surat: 0,
    proyek: 0,
    keamanan: 0,
    magang: 0,
    magangAktif: 0,
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedLoadedOnce, setFeedLoadedOnce] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadFeed = async () => {
      if (active) {
        setFeedLoading(true);
        setFeedError(null);
      }
      try {
        const result = await fetchLiveDashboardFeedData();
        if (!active) return;
        setItemsByDomain(result.itemsByDomain);
        setWeeklySeries(result.weeklySeries);
        setCounts(result.counts);
        setFeedLoadedOnce(true);
      } catch (e) {
        console.error("Gagal memuat data dashboard:", e);
        if (active) {
          setFeedError(
            "Koneksi ke layanan data sedang terganggu. Periksa jaringan lalu muat ulang."
          );
        }
      } finally {
        if (active) setFeedLoading(false);
      }
    };

    loadFeed();
    const intervalId = setInterval(loadFeed, 60000);
    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, [refreshKey]);

  useEffect(() => {
    if (!isSuperAdmin) return;
    let active = true;
    api
      .get("/admin/bidang-services")
      .then((res) => {
        if (active && res.data?.success) setBidangMatrixList(res.data.data);
      })
      .catch((e) =>
        console.error("Gagal memuat matriks layanan per bidang:", e)
      )
      .finally(() => {
        if (active) setMatrixLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [isSuperAdmin]);

  const allAllowedCards = useMemo(
    () =>
      filterDashboardCards(
        mounted,
        initialized,
        services.length,
        isSuperAdmin,
        selectedBidangId,
        bidangMatrixList,
        hasServicePermission
      ),
    [
      mounted,
      initialized,
      services,
      isSuperAdmin,
      selectedBidangId,
      bidangMatrixList,
      hasServicePermission,
    ]
  );

  useEffect(() => {
    setCustomSidebarCards(allAllowedCards);
    return () => setCustomSidebarCards(null);
  }, [allAllowedCards, setCustomSidebarCards]);

  const bidangOptions = [
    { value: "all", label: "Semua Bidang" },
    ...bidangMatrixList.map((b) => ({
      value: String(b.bidang_id),
      label: `[${b.bidang_code}] ${b.bidang_name}`,
    })),
  ];

  const isInitialLoading = feedLoading && !feedLoadedOnce;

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
        onRefresh={() => setRefreshKey((k) => k + 1)}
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

          <DashboardWorkbench
            itemsByDomain={itemsByDomain}
            counts={counts}
            loading={isInitialLoading}
            error={feedError}
            onRetry={() => setRefreshKey((k) => k + 1)}
            onNavigate={(path) => router.push(path)}
          />

          <DashboardTrendCard
            weeklySeries={weeklySeries}
            loading={isInitialLoading}
          />
        </main>
      </div>
    </div>
  );
}
