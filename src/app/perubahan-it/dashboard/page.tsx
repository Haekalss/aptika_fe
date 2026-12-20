"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  RefreshCw,
  Search,
} from "lucide-react";
import { SurfaceCard } from "@/components/atomic";
import { TableRowsSkeleton } from "@/components/ui/Skeleton";
import { FormPerubahanIT, StatusType } from "./types";
import DetailView from "./DetailView";
import { getPerubahanItById, getPerubahanItList } from "@/services/api";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://aptika-be.wasmer.dev/api";

function inferStatus(r: FormPerubahanIT): StatusType {
  if (r.status) {
    const s = r.status.toLowerCase();
    if (s === "disetujui") return "Disetujui";
    if (s === "ditolak") return "Ditolak";
    if (s === "selesai") return "Selesai";
    if (s === "pengerjaan") return "Pengerjaan";
    return "Menunggu";
  }
  const jp = r.jenis_permohonan ?? [];
  if (jp.some((j) => j.includes("Deaktivasi") || j.includes("Tolak"))) {
    return "Ditolak";
  }
  return "Menunggu";
}

function fmtDate(d?: string): string {
  if (!d) return "-";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const STATUS_BADGE: Record<StatusType, { cls: string; dot: string }> = {
  Menunggu: {
    cls: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
    dot: "bg-[#D97706]",
  },
  Disetujui: {
    cls: "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]",
    dot: "bg-[#007A42]",
  },
  Pengerjaan: {
    cls: "bg-[#EEF3FA] text-[#1B3B82] border-[#CBD5E1]",
    dot: "bg-[#1B3B82]",
  },
  Selesai: {
    cls: "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]",
    dot: "bg-[#007A42]",
  },
  Ditolak: {
    cls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    dot: "bg-[#DC2626]",
  },
};

export default function AdminPermohonanPage() {
  const [data, setData] = useState<FormPerubahanIT[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [currentView, setCurrentView] = useState<"list" | "detail" | "preview">(
    "list"
  );
  const [selectedData, setSelectedData] = useState<FormPerubahanIT | null>(
    null
  );
  const [loadingDetailId, setLoadingDetailId] = useState<number | null>(null);

  const [refreshTick, setRefreshTick] = useState(0);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    getPerubahanItList()
      .then((res) => {
        if (!active) return;
        const rows: FormPerubahanIT[] = Array.isArray(res)
          ? res
          : res?.data ?? [];
        setData([...rows].sort((a, b) => (b.id || 0) - (a.id || 0)));
      })
      .catch(() => {
        if (!active) return;
        setError("Tidak dapat terhubung ke server API.");
        setData([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshTick]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      const status = inferStatus(r);
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (!q) return true;
      const opd = (r.nama_perangkat_daerah ?? r.unit_kerja ?? "").toLowerCase();
      const app = (r.nama_aplikasi ?? "").toLowerCase();
      const rfc = (r.no_rfc ?? "").toLowerCase();
      const name = (r.pemohon ?? "").toLowerCase();
      const email = (r.email_dinas ?? "").toLowerCase();
      return [opd, app, rfc, name, email].some((v) => v.includes(q));
    });
  }, [data, search, statusFilter]);

  const totalCount = data.length;
  const activeCount = data.filter((r) => {
    const s = inferStatus(r);
    return s === "Menunggu" || s === "Pengerjaan";
  }).length;
  const completedCount = data.filter((r) => {
    const s = inferStatus(r);
    return s === "Disetujui" || s === "Selesai";
  }).length;

  const handleOpenDetail = async (row: FormPerubahanIT) => {
    setLoadingDetailId(row.id);
    try {
      const detail = await getPerubahanItById(row.id);
      setSelectedData(detail);
    } catch {
      setSelectedData(row);
    } finally {
      setLoadingDetailId(null);
      setCurrentView("detail");
    }
  };

  if ((currentView === "detail" || currentView === "preview") && selectedData) {
    return (
      <DetailView
        data={selectedData}
        viewMode={currentView}
        setViewMode={setCurrentView}
        apiUrl={API_URL}
        onBack={() => {
          setCurrentView("list");
          setSelectedData(null);
          loadData();
        }}
      />
    );
  }

  return (
    <div className="space-y-5 font-sans">
      {/* 3 Compact KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SurfaceCard className="border-[#DCE4F0] shadow-[0_4px_16px_rgba(14,36,84,0.05)] p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#526077]">
              Total Permintaan
            </p>
            <p className="text-2xl font-extrabold text-[#0E2454] mt-1 tabular-nums">
              {totalCount}
            </p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center shrink-0">
            <FileText size={18} aria-hidden="true" />
          </span>
        </SurfaceCard>

        <SurfaceCard className="border-[#DCE4F0] shadow-[0_4px_16px_rgba(14,36,84,0.05)] p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#526077]">
              Menunggu / Proses
            </p>
            <p className="text-2xl font-extrabold text-[#92400E] mt-1 tabular-nums">
              {activeCount}
            </p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center shrink-0">
            <Clock size={18} aria-hidden="true" />
          </span>
        </SurfaceCard>

        <SurfaceCard className="border-[#DCE4F0] shadow-[0_4px_16px_rgba(14,36,84,0.05)] p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#526077]">
              Disetujui & Selesai
            </p>
            <p className="text-2xl font-extrabold text-[#006B37] mt-1 tabular-nums">
              {completedCount}
            </p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-[#E7F6EE] text-[#006B37] flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} aria-hidden="true" />
          </span>
        </SurfaceCard>
      </div>

      {/* Main Table Card */}
      <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-[#0E2454]">
              Daftar Rekapitulasi Permintaan
            </h2>
            <p className="text-[11.5px] text-[#526077] mt-0.5">
              Menampilkan {filtered.length} dari {data.length} permohonan
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative sm:w-64">
              <Search
                size={14}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari RFC, OPD, atau pemohon..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1B3B82] transition-colors"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status permohonan"
              className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#1B3B82] cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Disetujui">Disetujui</option>
              <option value="Pengerjaan">Pengerjaan</option>
              <option value="Selesai">Selesai</option>
              <option value="Ditolak">Ditolak</option>
            </select>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              aria-label="Muat ulang data"
              title="Muat ulang data"
              className="h-9 w-9 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0E2454] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-60"
            >
              <RefreshCw
                size={14}
                aria-hidden="true"
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 text-xs font-semibold text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f1f5fb] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wide text-[#526077]">
                <th className="px-4 py-3 w-12 text-center">No</th>
                <th className="px-4 py-3">No RFC</th>
                <th className="px-4 py-3 whitespace-nowrap">Tanggal</th>
                <th className="px-4 py-3">Pemohon</th>
                <th className="px-4 py-3">Unit Kerja / OPD</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs text-[#334155]">
              {loading ? (
                <TableRowsSkeleton columns={7} rows={6} />
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-xs text-[#64748B]"
                  >
                    Tidak ada data permohonan yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((r, idx) => {
                  const status = inferStatus(r);
                  const badge = STATUS_BADGE[status];
                  const isRowLoading = loadingDetailId === r.id;

                  return (
                    <tr
                      key={r.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="px-4 py-3 text-center font-semibold text-[#64748B] tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-[#0E2454] whitespace-nowrap tabular-nums">
                        {r.no_rfc || `RFC-00${r.id}`}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-[#526077] tabular-nums">
                        {fmtDate(r.tanggal_permohonan)}
                      </td>
                      <td className="px-4 py-3 min-w-[160px]">
                        <p className="font-bold text-[#0F172A] leading-snug">
                          {r.pemohon}
                        </p>
                        {r.email_dinas && (
                          <p className="text-[11px] text-[#64748B] truncate max-w-[200px]">
                            {r.email_dinas}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 max-w-[220px]">
                        <span className="line-clamp-2 leading-snug">
                          {r.nama_perangkat_daerah || r.unit_kerja || "-"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap ${badge.cls}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}
                          />
                          <span>{status}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(r)}
                          disabled={loadingDetailId !== null}
                          className="h-8 px-3 rounded-lg bg-[#EEF3FA] hover:bg-[#DCE4F0] border border-[#CBD5E1] text-[#0E2454] text-[11.5px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Eye size={13} aria-hidden="true" />
                          <span>{isRowLoading ? "..." : "Detail"}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SurfaceCard>
    </div>
  );
}
