"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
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
} from "@/components/dashboard/dashboardFeedService";
import {
  DashboardHeroBanner,
  SuperAdminBidangSelector,
} from "@/components/dashboard/DashboardTopSections";
import { DashboardServiceModulesGrid } from "@/components/dashboard/DashboardServiceModulesGrid";
import { DashboardBottomFeedSection } from "@/components/dashboard/DashboardBottomFeed";

function filterDashboardCards(
  mounted: boolean,
  isSuperAdmin: boolean,
  selectedBidangId: string,
  bidangMatrixList: BidangMatrixItem[],
  hasServicePermission: (code: string) => boolean
): DashboardCardItem[] {
  if (!mounted) return ALL_DASHBOARD_CARDS;
  if (isSuperAdmin) {
    if (selectedBidangId === "all") return ALL_DASHBOARD_CARDS;
    const targetBidang = bidangMatrixList.find((b) => String(b.bidang_id) === selectedBidangId);
    if (!targetBidang) return ALL_DASHBOARD_CARDS;
    return ALL_DASHBOARD_CARDS.filter((card) => {
      if (card.code === "DATA_MASTER" || card.code === "WHATSAPP_BOT") return true;
      const svc = targetBidang.services.find((s) => s.code === card.code);
      return svc ? svc.is_enabled : true;
    });
  }
  return ALL_DASHBOARD_CARDS.filter(
    (c) => c.code === "DATA_MASTER" || c.code === "WHATSAPP_BOT" || hasServicePermission(c.code)
  );
}

export default function Homepage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  const { user, bidang, isAdminAptika, hasServicePermission, fetchProfile } = useAuthStore();

  const isSuperAdmin =
    isAdminAptika ||
    (user?.role === "admin" && (bidang?.code === "APTIKA" || (user as any)?.bidang_id === 3));

  const [selectedBidangId, setSelectedBidangId] = useState<string>("all");
  const [bidangMatrixList, setBidangMatrixList] = useState<BidangMatrixItem[]>([]);
  const [matrixLoading, setMatrixLoading] = useState(false);
  const [liveActivities, setLiveActivities] = useState<DashboardActivityItem[]>(INITIAL_ACTIVITIES);
  const [liveAnnouncements, setLiveAnnouncements] =
    useState<DashboardAnnouncementItem[]>(INITIAL_ANNOUNCEMENTS);
  const [, setModuleStats] = useState<Record<string, string>>({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedLoading, setFeedLoading] = useState(false);
  const [showAllActivities, setShowAllActivities] = useState(false);

  useEffect(() => {
    let active = true;
    const loadFeed = async () => {
      if (active) setFeedLoading(true);
      try {
        const result = await fetchLiveDashboardFeedData();
        if (!active) return;
        if (result.activities.length > 0) setLiveActivities(result.activities);
        setModuleStats(result.moduleStats);
        setLiveAnnouncements(result.announcements);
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
    setMounted(true);
    fetchProfile();
  }, [fetchProfile]);

  const fetchMatrix = useCallback(async () => {
    if (!isSuperAdmin) return;
    setMatrixLoading(true);
    try {
      const res = await api.get("/admin/bidang-services");
      if (res.data?.success) setBidangMatrixList(res.data.data);
    } catch (e) {
      console.error("Gagal memuat matriks layanan per bidang:", e);
    } finally {
      setMatrixLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    if (isSuperAdmin) fetchMatrix();
  }, [isSuperAdmin, fetchMatrix]);

  const cards = filterDashboardCards(
    mounted,
    isSuperAdmin,
    selectedBidangId,
    bidangMatrixList,
    hasServicePermission
  );

  return (
    <div className="flex flex-col gap-6 pb-6 font-sans">
      <DashboardHeroBanner isSuperAdmin={isSuperAdmin} cardsCount={cards.length} />

      {isSuperAdmin && (
        <SuperAdminBidangSelector
          selectedBidangId={selectedBidangId}
          bidangMatrixList={bidangMatrixList}
          matrixLoading={matrixLoading}
          onSelectChange={setSelectedBidangId}
        />
      )}

      <DashboardServiceModulesGrid cards={cards} onNavigate={(path) => router.push(path)} />

      <DashboardBottomFeedSection
        liveActivities={liveActivities}
        liveAnnouncements={liveAnnouncements}
        feedLoading={feedLoading}
        showAllActivities={showAllActivities}
        onToggleShowAll={() => setShowAllActivities((v) => !v)}
        onRefresh={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
