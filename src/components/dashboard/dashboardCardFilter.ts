import {
  ALL_DASHBOARD_CARDS,
  type BidangMatrixItem,
  type DashboardCardItem,
} from "./dashboardFeedService";

/**
 * Filter kartu modul sesuai status sesi, role, bidang terpilih (Super Admin),
 * dan izin layanan user.
 */
export function filterDashboardCards(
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
      (bidang) => String(bidang.bidang_id) === selectedBidangId
    );
    if (!targetBidang) return ALL_DASHBOARD_CARDS;
    return ALL_DASHBOARD_CARDS.filter((card) => {
      if (card.code === "DATA_MASTER" || card.code === "WHATSAPP_BOT") {
        return true;
      }
      const service = targetBidang.services.find((s) => s.code === card.code);
      return service ? service.is_enabled : true;
    });
  }
  if (servicesCount === 0) return ALL_DASHBOARD_CARDS;
  return ALL_DASHBOARD_CARDS.filter(
    (card) =>
      card.code === "DATA_MASTER" ||
      card.code === "WHATSAPP_BOT" ||
      hasServicePermission(card.code)
  );
}
