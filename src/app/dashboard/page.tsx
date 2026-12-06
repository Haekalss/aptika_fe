"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { SearchInputBox } from "@/components/atomic";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import { api } from "@/services/api";
import {
  ALL_DASHBOARD_CARDS,
  INITIAL_ACTIVITIES,
  INITIAL_ANNOUNCEMENTS,
  fetchLiveDashboardFeedData,
  type BidangMatrixItem,
  type DashboardActivityItem,
  type DashboardAnnouncementItem,
  type DashboardCardItem,
  type DashboardKpiCounts,
} from "@/components/dashboard/dashboardFeedService";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { DashboardKpiRow } from "@/components/dashboard/DashboardKpiRow";
import { DashboardActivityPanel } from "@/components/dashboard/DashboardActivityPanel";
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

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBidangId, setSelectedBidangId] = useState<string>("all");
  const [bidangMatrixList, setBidangMatrixList] = useState<BidangMatrixItem[]>(
    []
  );
  const [matrixLoaded, setMatrixLoaded] = useState(false);
  const matrixLoading = isSuperAdmin && !matrixLoaded;

  const [liveActivities, setLiveActivities] =
    useState<DashboardActivityItem[]>(INITIAL_ACTIVITIES);
  const [liveAnnouncements, setLiveAnnouncements] =
    useState<DashboardAnnouncementItem[]>(INITIAL_ANNOUNCEMENTS);
  const [counts, setCounts] = useState<DashboardKpiCounts>({
    suratDanRfc: 0,
    tugasDigital: 0,
    pesertaMagang: 0,
    keamananSmki: 0,
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedLoading, setFeedLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const loadFeed = async () => {
      if (active) setFeedLoading(true);
      try {
        const result = await fetchLiveDashboardFeedData();
        if (!active) return;
        if (result.activities.length > 0) setLiveActivities(result.activities);
        setLiveAnnouncements(result.announcements);
        setCounts(result.counts);
      } catch (e) {
        console.error("Gagal memuat aktivitas terbaru dashboard:", e);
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

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-[#EEF2F7]">
      <DashboardTopBar
        fullName={fullName}
        roleLabel={roleLabel}
        unitName={unitName}
        avatarUrl={avatarUrl}
        isAdmin={isAdmin}
        isSuperAdmin={isSuperAdmin}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedBidangId={selectedBidangId}
        bidangOptions={bidangOptions}
        matrixLoading={matrixLoading}
        onBidangChange={setSelectedBidangId}
        feedLoading={feedLoading}
        onRefresh={() => setRefreshKey((k) => k + 1)}
        onOpenMobileRail={openMobileRail}
        onOpenProfile={() => router.push("/profile")}
      />

      <main className="flex-1 px-4 sm:px-6 lg:px-7 py-6 space-y-6 max-w-[1360px] w-full mx-auto">
        <div className="flex flex-col sm:flex-row gap-2.5 md:hidden">
          <SearchInputBox
            value={searchQuery}
            onChange={setSearchQuery}
            variant="mobile"
          />
          {isSuperAdmin && (
            <div className="sm:w-[220px]">
              <CustomSelect
                id="mobile-bidang-select"
                value={selectedBidangId}
                disabled={matrixLoading}
                options={bidangOptions}
                onChange={setSelectedBidangId}
              />
            </div>
          )}
        </div>

        <DashboardKpiRow
          counts={counts}
          onNavigate={(path) => router.push(path)}
        />

        <DashboardActivityPanel
          activities={liveActivities}
          announcements={liveAnnouncements}
          searchQuery={searchQuery}
          onResetSearch={() => setSearchQuery("")}
        />
      </main>
    </div>
  );
}
