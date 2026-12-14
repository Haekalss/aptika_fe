"use client";

import { useEffect, useMemo, useState } from "react";

import { api } from "@/services/api";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import type { AdminAuditEntry, AdminStats } from "../adminTypes";
import { buildAdminKpis } from "../config/adminKpiViewModel";
import { resolveAdminQuickAccessItems } from "../config/adminHeroConfig";
import type { AdminWorkbenchTab } from "./auditLogConfig";

/** Hook: seluruh state & aksi halaman Dashboard Admin. */
export function useAdminDashboardPage() {
  const { isSuperAdmin, fullName, hasServicePermission } = useSessionIdentity({
    autoFetch: false,
  });

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [statsRefreshKey, setStatsRefreshKey] = useState(0);

  const [activeTab, setActiveTab] = useState<AdminWorkbenchTab>("audit");
  const [logs, setLogs] = useState<AdminAuditEntry[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [logsRefreshKey, setLogsRefreshKey] = useState(0);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AdminAuditEntry | null>(null);
  const [heroQuery, setHeroQuery] = useState("");
  const [showWorkbench, setShowWorkbench] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get("/admin/stats")
      .then((res) => {
        if (!active) return;
        setStats(res.data);
        setStatsError(null);
      })
      .catch(() => {
        if (!active) return;
        setStatsError(
          "Gagal memuat ringkasan statistik sistem. Coba muat ulang."
        );
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statsRefreshKey]);

  useEffect(() => {
    if (!isSuperAdmin) return;
    let active = true;

    const params: Record<string, string | number> = {
      page: currentPage,
      per_page: 20,
    };
    if (search.trim()) params.search = search.trim();
    if (actionFilter) params.action = actionFilter;

    api
      .get("/admin/audit-logs", { params })
      .then((res) => {
        if (!active) return;
        setLogs(Array.isArray(res.data?.data) ? res.data.data : []);
        setLastPage(res.data?.last_page ?? 1);
        setLogsError(null);
      })
      .catch(() => {
        if (!active) return;
        setLogsError("Gagal memuat riwayat audit log administrator.");
      })
      .finally(() => {
        if (active) setLogsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isSuperAdmin, currentPage, search, actionFilter, logsRefreshKey]);

  useEffect(() => {
    if (!selectedLog) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedLog(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedLog]);

  const handleRefreshStats = () => {
    setStatsLoading(true);
    setStatsError(null);
    setStatsRefreshKey((key) => key + 1);
  };

  const handleRefreshLogs = () => {
    setLogsLoading(true);
    setLogsError(null);
    setLogsRefreshKey((key) => key + 1);
  };

  const updateSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
    setLogsLoading(true);
  };

  const clearSearch = () => {
    setSearch("");
    setCurrentPage(1);
    setLogsLoading(true);
  };

  const updateActionFilter = (value: string) => {
    setActionFilter(value);
    setCurrentPage(1);
    setLogsLoading(true);
  };

  const goPrevPage = () => {
    setCurrentPage((page) => Math.max(1, page - 1));
    setLogsLoading(true);
  };

  const goNextPage = () => {
    setCurrentPage((page) => Math.min(lastPage, page + 1));
    setLogsLoading(true);
  };

  const perBidangList = stats?.per_bidang ?? [];

  const kpiCards = useMemo(
    () => (stats ? buildAdminKpis(stats, isSuperAdmin) : []),
    [stats, isSuperAdmin]
  );

  const quickItems = useMemo(
    () => resolveAdminQuickAccessItems({ isSuperAdmin, hasServicePermission }),
    [isSuperAdmin, hasServicePermission]
  );

  return {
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
  };
}
