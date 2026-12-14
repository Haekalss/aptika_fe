"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import { api } from "@/services/api";
import { usePersistentShell } from "@/components/layout/PersistentAppShell";
import {
  fetchLiveDashboardFeedData,
  type BidangMatrixItem,
  type DashboardDomainCounts,
  type DashboardWorkItem,
  type WeeklyActivityPoint,
  type WorkbenchDomainKey,
} from "./dashboardFeedService";
import { filterDashboardCards } from "./dashboardCardFilter";
import { buildDashboardKpis } from "./dashboardKpiViewModel";

const EMPTY_DOMAIN_ITEMS: Record<WorkbenchDomainKey, DashboardWorkItem[]> = {
  prioritas: [],
  surat: [],
  proyek: [],
  keamanan: [],
  magang: [],
};

const INITIAL_COUNTS: DashboardDomainCounts = {
  prioritas: 0,
  surat: 0,
  proyek: 0,
  keamanan: 0,
  magang: 0,
  magangAktif: 0,
};

/** Hook: seluruh state, efek, dan turunan data halaman Dashboard Utama. */
export function useDashboardPage() {
  const router = useRouter();
  const { openMobileRail, setCustomSidebarCards } = usePersistentShell();
  const identity = useSessionIdentity({ autoFetch: true });
  const { mounted, initialized, services, isSuperAdmin, hasServicePermission } =
    identity;

  const [selectedBidangId, setSelectedBidangId] = useState("all");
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
  const [counts, setCounts] = useState<DashboardDomainCounts>(INITIAL_COUNTS);
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedLoadedOnce, setFeedLoadedOnce] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [heroQuery, setHeroQuery] = useState("");
  const [showWorkbench, setShowWorkbench] = useState(false);

  const refresh = () => setRefreshKey((key) => key + 1);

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
      } catch (error) {
        console.error("Gagal memuat data dashboard:", error);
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
      .catch((error) =>
        console.error("Gagal memuat matriks layanan per bidang:", error)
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

  const bidangOptions = useMemo(
    () => [
      { value: "all", label: "Semua Bidang" },
      ...bidangMatrixList.map((bidang) => ({
        value: String(bidang.bidang_id),
        label: `[${bidang.bidang_code}] ${bidang.bidang_name}`,
      })),
    ],
    [bidangMatrixList]
  );

  const kpiCards = useMemo(
    () => buildDashboardKpis(counts, weeklySeries),
    [counts, weeklySeries]
  );

  const recentItems = useMemo(() => {
    const seen = new Set<string>();
    return Object.values(itemsByDomain)
      .flat()
      .filter((item) => {
        const key = `${item.href}|${item.title}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5);
  }, [itemsByDomain]);

  return {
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
    isInitialLoading: feedLoading && !feedLoadedOnce,
  };
}
