"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  ToggleRight,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  X,
  Clock,
  Monitor,
  User,
  Info,
  AlertCircle,
  Building2,
  ClipboardList,
  ArrowRight,
} from "lucide-react";
import { SurfaceCard } from "@/components/atomic";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import { api } from "@/services/api";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";

interface BidangStat {
  bidang_id: number;
  bidang_name: string;
  bidang_code: string;
  total: number;
  active: number;
  inactive: number;
  admins: number;
}

interface Stats {
  total_users: number;
  active_users: number;
  inactive_users: number;
  admin_count: number;
  active_services: number;
  total_services: number;
  is_super_admin: boolean;
  per_bidang?: BidangStat[];
}

interface AuditEntry {
  id: number;
  action: string;
  description: string;
  ip_address: string;
  created_at: string;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  causer: { id: number; name: string; email: string } | null;
}

type AdminWorkbenchTab = "audit" | "bidang";

const ACTION_BADGE_STYLES: Record<string, string> = {
  create: "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]",
  update: "bg-[#EEF3FA] text-[#0E2454] border-[#CBD5E1]",
  delete: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  toggle: "bg-[#F3E8FF] text-[#6B21A8] border-[#E9D5FF]",
  reset_password: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  impersonate: "bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]",
  force_logout: "bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]",
};

const ACTION_OPTIONS: SelectOption[] = [
  { value: "", label: "Semua Aksi" },
  { value: "create", label: "CREATE" },
  { value: "update", label: "UPDATE" },
  { value: "delete", label: "DELETE" },
  { value: "toggle", label: "TOGGLE" },
  { value: "reset_password", label: "RESET PASSWORD" },
  { value: "impersonate", label: "IMPERSONATE" },
  { value: "force_logout", label: "FORCE LOGOUT" },
];

function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
  iconBg,
  iconColor,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  hint?: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <SurfaceCard className="border-[#DCE4F0] shadow-[0_4px_16px_rgba(14,36,84,0.04)] p-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#526077] truncate">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-extrabold text-[#0E2454] tabular-nums tracking-tight leading-none">
          {value}
        </p>
        {hint && (
          <p className="mt-1.5 text-[11px] font-medium text-[#526077] truncate">
            {hint}
          </p>
        )}
      </div>
      <span
        className={`w-10 h-10 rounded-xl ${iconBg} ${iconColor} flex items-center justify-center shrink-0`}
      >
        <Icon size={18} aria-hidden="true" />
      </span>
    </SurfaceCard>
  );
}

export default function AdminDashboardPage() {
  const { isSuperAdmin } = useSessionIdentity({ autoFetch: false });

  const [stats, setStats] = useState<Stats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [statsRefreshKey, setStatsRefreshKey] = useState(0);

  const [activeTab, setActiveTab] = useState<AdminWorkbenchTab>("audit");

  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [logsRefreshKey, setLogsRefreshKey] = useState(0);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditEntry | null>(null);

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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedLog(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedLog]);

  const handleRefreshStats = () => {
    setStatsLoading(true);
    setStatsError(null);
    setStatsRefreshKey((k) => k + 1);
  };

  const handleRefreshLogs = () => {
    setLogsLoading(true);
    setLogsError(null);
    setLogsRefreshKey((k) => k + 1);
  };

  const perBidangList = stats?.per_bidang ?? [];

  return (
    <div className="space-y-5">
      {/* KPI Metric Strip */}
      {statsLoading ? (
        <div
          className={`grid grid-cols-2 gap-4 ${
            isSuperAdmin ? "sm:grid-cols-3 lg:grid-cols-5" : "lg:grid-cols-4"
          }`}
        >
          {Array.from({ length: isSuperAdmin ? 5 : 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[100px] rounded-2xl bg-white border border-[#DCE4F0] animate-pulse"
            />
          ))}
        </div>
      ) : statsError ? (
        <SurfaceCard className="border-[#FECACA] bg-[#FEF2F2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <AlertCircle
              size={18}
              aria-hidden="true"
              className="text-[#B91C1C] shrink-0"
            />
            <p className="text-xs font-semibold text-[#991B1B]">{statsError}</p>
          </div>
          <button
            type="button"
            onClick={handleRefreshStats}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-white border border-[#FECACA] text-[#991B1B] hover:bg-[#FEE2E2] text-xs font-bold cursor-pointer shrink-0 transition-colors"
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
        </SurfaceCard>
      ) : stats ? (
        <div
          className={`grid grid-cols-2 gap-4 ${
            isSuperAdmin ? "sm:grid-cols-3 lg:grid-cols-5" : "lg:grid-cols-4"
          }`}
        >
          <MetricCard
            icon={Users}
            label="Total Pengguna"
            value={stats.total_users}
            hint="Seluruh akun terdaftar"
            iconBg="bg-[#EEF3FA]"
            iconColor="text-[#1B3B82]"
          />
          <MetricCard
            icon={UserCheck}
            label="Pengguna Aktif"
            value={stats.active_users}
            hint="Dapat mengakses sistem"
            iconBg="bg-[#E7F6EE]"
            iconColor="text-[#006B37]"
          />
          <MetricCard
            icon={UserX}
            label="Pengguna Nonaktif"
            value={stats.inactive_users}
            hint="Akses dinonaktifkan"
            iconBg="bg-[#FEF2F2]"
            iconColor="text-[#B91C1C]"
          />
          <MetricCard
            icon={ShieldCheck}
            label="Total Admin"
            value={stats.admin_count}
            hint="Pengelola unit kerja"
            iconBg="bg-[#EEF3FA]"
            iconColor="text-[#0E2454]"
          />
          {isSuperAdmin && (
            <MetricCard
              icon={ToggleRight}
              label="Layanan Aktif"
              value={`${stats.active_services}/${stats.total_services}`}
              hint="Modul lintas bidang"
              iconBg="bg-[#E7F6EE]"
              iconColor="text-[#006B37]"
            />
          )}
        </div>
      ) : null}

      {/* Super Admin Workbench: Audit Trail Log + Statistik Per Bidang */}
      {isSuperAdmin ? (
        <SurfaceCard
          as="section"
          aria-label="Pengawasan Sistem Administrator"
          className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)]"
        >
          {/* Row 1: Title + Filters */}
          <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#F1F5F9] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold text-[#0E2454] tracking-tight">
                Pengawasan Sistem
              </h1>
              <p className="text-[11px] font-medium text-[#526077] mt-0.5">
                Riwayat aktivitas administrator dan sebaran pengguna lintas unit
                kerja
              </p>
            </div>

            {activeTab === "audit" ? (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:flex-initial sm:w-[230px]">
                  <label htmlFor="audit-search" className="sr-only">
                    Cari keterangan audit log
                  </label>
                  <Search
                    size={14}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#526077]"
                  />
                  <input
                    id="audit-search"
                    type="search"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCurrentPage(1);
                      setLogsLoading(true);
                    }}
                    placeholder="Cari keterangan log..."
                    className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#F8FAFC] border border-[#DCE4F0] text-xs font-medium text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#1B3B82] focus:ring-2 focus:ring-[#1B3B82]/15 transition-colors"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setCurrentPage(1);
                        setLogsLoading(true);
                      }}
                      aria-label="Bersihkan pencarian"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full hover:bg-[#E2E8F0] text-[#526077] flex items-center justify-center cursor-pointer"
                    >
                      <X size={12} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="w-[170px]">
                  <CustomSelect
                    id="audit-action-filter"
                    value={actionFilter}
                    options={ACTION_OPTIONS}
                    onChange={(val) => {
                      setActionFilter(val);
                      setCurrentPage(1);
                      setLogsLoading(true);
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleRefreshLogs}
                  aria-label="Muat ulang audit log"
                  title="Muat ulang audit log"
                  className="w-9 h-9 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FA] border border-[#DCE4F0] text-[#0E2454] flex items-center justify-center cursor-pointer transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
                >
                  <RefreshCw
                    size={14}
                    aria-hidden="true"
                    className={logsLoading ? "animate-spin" : ""}
                  />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleRefreshStats}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FA] border border-[#DCE4F0] text-[#0E2454] text-xs font-bold cursor-pointer transition-colors w-fit"
              >
                <RefreshCw
                  size={13}
                  aria-hidden="true"
                  className={statsLoading ? "animate-spin" : ""}
                />
                <span>Muat Ulang</span>
              </button>
            )}
          </div>

          {/* Row 2: Clean Underline Tabs (matching DashboardWorkbench) */}
          <div
            role="tablist"
            aria-label="Kategori Pengawasan Admin"
            className="px-4 sm:px-5 bg-[#F8FAFC]/70 border-b border-[#DCE4F0] flex flex-wrap items-center gap-x-1 gap-y-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "audit"}
              onClick={() => setActiveTab("audit")}
              className={`relative min-h-[42px] px-3 py-2 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
                activeTab === "audit"
                  ? "text-[#0E2454]"
                  : "text-[#526077] hover:text-[#0E2454]"
              }`}
            >
              <ClipboardList
                size={14}
                aria-hidden="true"
                className={
                  activeTab === "audit" ? "text-[#1B3B82]" : "text-[#64748B]"
                }
              />
              <span>Audit Trail Log</span>
              {activeTab === "audit" && (
                <span
                  aria-hidden="true"
                  className="absolute left-2 right-2 bottom-0 h-[2.5px] rounded-full bg-[#0E2454]"
                />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "bidang"}
              onClick={() => setActiveTab("bidang")}
              className={`relative min-h-[42px] px-3 py-2 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
                activeTab === "bidang"
                  ? "text-[#0E2454]"
                  : "text-[#526077] hover:text-[#0E2454]"
              }`}
            >
              <Building2
                size={14}
                aria-hidden="true"
                className={
                  activeTab === "bidang" ? "text-[#1B3B82]" : "text-[#64748B]"
                }
              />
              <span>Statistik Per Bidang</span>
              {perBidangList.length > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                    activeTab === "bidang"
                      ? "bg-[#0E2454] text-white"
                      : "bg-[#E2E8F0] text-[#334155]"
                  }`}
                >
                  {perBidangList.length}
                </span>
              )}
              {activeTab === "bidang" && (
                <span
                  aria-hidden="true"
                  className="absolute left-2 right-2 bottom-0 h-[2.5px] rounded-full bg-[#0E2454]"
                />
              )}
            </button>
          </div>

          {/* Tab Panel: Audit Trail Log */}
          {activeTab === "audit" && (
            <>
              {logsError ? (
                <div className="px-5 py-12 text-center space-y-3">
                  <AlertCircle
                    size={24}
                    aria-hidden="true"
                    className="text-[#B91C1C] mx-auto"
                  />
                  <p className="text-xs font-semibold text-[#991B1B]">
                    {logsError}
                  </p>
                  <button
                    type="button"
                    onClick={handleRefreshLogs}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    <RefreshCw size={13} aria-hidden="true" />
                    <span>Muat Ulang</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#526077] text-left">
                          <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                            Waktu
                          </th>
                          <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                            Admin
                          </th>
                          <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                            Aksi
                          </th>
                          <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                            Keterangan
                          </th>
                          <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                            IP Address
                          </th>
                          <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px] text-right">
                            Detail
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9]">
                        {logsLoading ? (
                          Array.from({ length: 5 }).map((_, i) => (
                            <tr key={i}>
                              <td colSpan={6} className="px-5 py-3.5">
                                <div className="h-5 rounded-lg bg-[#F1F5F9] animate-pulse" />
                              </td>
                            </tr>
                          ))
                        ) : logs.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-5 py-14 text-center text-[#526077]"
                            >
                              <p className="text-sm font-bold text-[#0E2454]">
                                Belum ada riwayat aktivitas
                              </p>
                              <p className="text-xs text-[#526077] mt-1">
                                {search || actionFilter
                                  ? "Tidak ada log yang cocok dengan pencarian atau filter aksi saat ini."
                                  : "Aktivitas perubahan sistem oleh administrator akan tercatat otomatis di sini."}
                              </p>
                            </td>
                          </tr>
                        ) : (
                          logs.map((log) => (
                            <tr
                              key={log.id}
                              className="hover:bg-[#F8FAFC] transition-colors"
                            >
                              <td className="px-5 py-3.5 text-[#526077] whitespace-nowrap tabular-nums">
                                {new Date(log.created_at).toLocaleString(
                                  "id-ID",
                                  {
                                    dateStyle: "short",
                                    timeStyle: "short",
                                  }
                                )}
                              </td>
                              <td className="px-5 py-3.5">
                                <p className="font-bold text-[#0F172A]">
                                  {log.causer?.name ?? "-"}
                                </p>
                                <p className="text-[#526077] text-[11px]">
                                  {log.causer?.email ?? "-"}
                                </p>
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap">
                                <span
                                  className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${
                                    ACTION_BADGE_STYLES[log.action] ??
                                    "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                                  }`}
                                >
                                  {log.action.replace(/_/g, " ")}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-[#334155] max-w-xs">
                                <p className="truncate font-medium">
                                  {log.description || "-"}
                                </p>
                              </td>
                              <td className="px-5 py-3.5 text-[#526077] font-mono text-[11px] whitespace-nowrap">
                                {log.ip_address || "-"}
                              </td>
                              <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedLog(log)}
                                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-[#EEF3FA] hover:bg-[#0E2454] text-[#0E2454] hover:text-white text-[11px] font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
                                >
                                  <Eye size={13} aria-hidden="true" />
                                  <span>Detail</span>
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC]/60">
                    <span className="text-xs font-medium text-[#526077] tabular-nums">
                      Halaman{" "}
                      <strong className="text-[#0E2454]">{currentPage}</strong>{" "}
                      dari{" "}
                      <strong className="text-[#0E2454]">{lastPage}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Halaman sebelumnya"
                        disabled={currentPage <= 1 || logsLoading}
                        onClick={() => {
                          setCurrentPage((p) => Math.max(1, p - 1));
                          setLogsLoading(true);
                        }}
                        className="w-9 h-9 rounded-xl bg-white border border-[#DCE4F0] text-[#0E2454] hover:bg-[#EEF3FA] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronLeft size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Halaman berikutnya"
                        disabled={currentPage >= lastPage || logsLoading}
                        onClick={() => {
                          setCurrentPage((p) => Math.min(lastPage, p + 1));
                          setLogsLoading(true);
                        }}
                        className="w-9 h-9 rounded-xl bg-white border border-[#DCE4F0] text-[#0E2454] hover:bg-[#EEF3FA] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* Tab Panel: Statistik Per Bidang */}
          {activeTab === "bidang" && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#526077] text-left">
                    <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                      Bidang / Unit Kerja
                    </th>
                    <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                      Total
                    </th>
                    <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                      Aktif
                    </th>
                    <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                      Nonaktif
                    </th>
                    <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                      Admin
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {statsLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={5} className="px-5 py-3.5">
                          <div className="h-5 rounded-lg bg-[#F1F5F9] animate-pulse" />
                        </td>
                      </tr>
                    ))
                  ) : perBidangList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-12 text-center text-[#526077]"
                      >
                        Data statistik per bidang belum tersedia.
                      </td>
                    </tr>
                  ) : (
                    perBidangList.map((b) => (
                      <tr
                        key={b.bidang_id}
                        className="hover:bg-[#F8FAFC] transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#EEF3FA] text-[#0E2454] border border-[#CBD5E1]">
                              {b.bidang_code}
                            </span>
                            <span className="font-bold text-[#0F172A]">
                              {b.bidang_name}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-extrabold text-[#0E2454] tabular-nums">
                          {b.total}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-[#006B37] tabular-nums">
                          {b.active}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-[#B91C1C] tabular-nums">
                          {b.inactive}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-[#1B3B82] tabular-nums">
                          {b.admins}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </SurfaceCard>
      ) : (
        /* Admin Bidang Clean Notice Card */
        <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center shrink-0">
              <Info size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-[#0E2454]">
                Ruang Kelola Admin Bidang
              </h2>
              <p className="text-xs text-[#526077] mt-1 leading-relaxed">
                Audit Trail Log dan matriks layanan lintas unit kerja dikelola
                oleh Super Admin. Anda dapat mengelola akun pegawai di unit
                kerja Anda melalui menu Manajemen Pengguna.
              </p>
            </div>
          </div>

          <Link
            href="/admin/users"
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
          >
            <span>Buka Manajemen Pengguna</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </SurfaceCard>
      )}

      {/* Detail Audit Log Modal */}
      {selectedLog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="audit-log-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2454]/55 backdrop-blur-[2px] p-4"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="bg-white border border-[#DCE4F0] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#0E2454] text-white">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
                  <Info size={16} aria-hidden="true" className="text-[#FACC15]" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="audit-log-modal-title"
                    className="text-sm font-extrabold truncate"
                  >
                    Detail Log #{selectedLog.id}
                  </h2>
                  <p className="text-[11px] text-[#CBD5E1]">
                    Riwayat aktivitas administrator
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Tutup detail log"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 space-y-4 max-h-[72vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 flex items-start gap-3">
                  <Clock
                    size={15}
                    aria-hidden="true"
                    className="text-[#1B3B82] mt-0.5 shrink-0"
                  />
                  <div>
                    <p className="text-[10px] text-[#526077] font-bold uppercase tracking-wider">
                      Waktu
                    </p>
                    <p className="text-xs text-[#0F172A] font-semibold mt-0.5 tabular-nums">
                      {new Date(selectedLog.created_at).toLocaleString(
                        "id-ID",
                        {
                          dateStyle: "long",
                          timeStyle: "medium",
                        }
                      )}
                    </p>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 flex items-start gap-3">
                  <Monitor
                    size={15}
                    aria-hidden="true"
                    className="text-[#1B3B82] mt-0.5 shrink-0"
                  />
                  <div>
                    <p className="text-[10px] text-[#526077] font-bold uppercase tracking-wider">
                      IP Address
                    </p>
                    <p className="text-xs text-[#0F172A] font-mono font-semibold mt-0.5">
                      {selectedLog.ip_address || "-"}
                    </p>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 flex items-start gap-3">
                  <User
                    size={15}
                    aria-hidden="true"
                    className="text-[#1B3B82] mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] text-[#526077] font-bold uppercase tracking-wider">
                      Admin
                    </p>
                    <p className="text-xs text-[#0F172A] font-bold mt-0.5 truncate">
                      {selectedLog.causer?.name ?? "-"}
                    </p>
                    <p className="text-[11px] text-[#526077] truncate">
                      {selectedLog.causer?.email ?? "-"}
                    </p>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 flex items-start gap-3">
                  <ShieldCheck
                    size={15}
                    aria-hidden="true"
                    className="text-[#1B3B82] mt-0.5 shrink-0"
                  />
                  <div>
                    <p className="text-[10px] text-[#526077] font-bold uppercase tracking-wider mb-1">
                      Jenis Aksi
                    </p>
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                        ACTION_BADGE_STYLES[selectedLog.action] ??
                        "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                      }`}
                    >
                      {selectedLog.action.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
                <p className="text-[10px] text-[#526077] font-bold uppercase tracking-wider mb-1.5">
                  Keterangan
                </p>
                <p className="text-xs text-[#0F172A] leading-relaxed font-medium">
                  {selectedLog.description || "-"}
                </p>
              </div>

              {selectedLog.old_values &&
                Object.keys(selectedLog.old_values).length > 0 && (
                  <div>
                    <p className="text-[11px] font-bold text-[#B91C1C] uppercase tracking-wider mb-1.5">
                      Nilai Sebelum Perubahan
                    </p>
                    <pre className="text-xs text-[#0F172A] bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 overflow-x-auto max-h-48 font-mono leading-relaxed">
                      {JSON.stringify(selectedLog.old_values, null, 2)}
                    </pre>
                  </div>
                )}

              {selectedLog.new_values &&
                Object.keys(selectedLog.new_values).length > 0 && (
                  <div>
                    <p className="text-[11px] font-bold text-[#006B37] uppercase tracking-wider mb-1.5">
                      Nilai Sesudah Perubahan
                    </p>
                    <pre className="text-xs text-[#0F172A] bg-[#E7F6EE] border border-[#BBF7D0] rounded-xl p-4 overflow-x-auto max-h-48 font-mono leading-relaxed">
                      {JSON.stringify(selectedLog.new_values, null, 2)}
                    </pre>
                  </div>
                )}

              {!selectedLog.old_values && !selectedLog.new_values && (
                <div className="flex items-center gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
                  <Info
                    size={15}
                    aria-hidden="true"
                    className="text-[#526077] shrink-0"
                  />
                  <p className="text-xs text-[#526077]">
                    Tidak ada payload perubahan data yang tersimpan untuk log
                    audit ini.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="min-h-[40px] px-5 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
