"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/services/api";
import { showToast } from "@/components/ui/Toast";
import { SurfaceCard } from "@/components/atomic";
import { useAuthStore } from "@/store/useAuthStore";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import {
  ShieldAlert,
  RefreshCw,
  CheckCircle2,
  XCircle,
  FileText,
  Layers,
  LayoutGrid,
  AlertCircle,
} from "lucide-react";

interface ServiceItem {
  service_id: number;
  parent_id?: number | null;
  code: string;
  name: string;
  is_enabled: boolean;
}

interface BidangMatrix {
  bidang_id: number;
  bidang_code: string;
  bidang_name: string;
  services: ServiceItem[];
}

type TabType = "MAIN" | "SURAT" | "IKI";

const TAB_COLUMNS: Record<TabType, { code: string; label: string }[]> = {
  MAIN: [
    { code: "ADMINISTRASI_SURAT", label: "Administrasi Surat" },
    { code: "IKI_REPORT", label: "IKI Report" },
    { code: "MANAJEMEN_TUGAS", label: "Manajemen Tugas Digital" },
    { code: "MAGANG", label: "Magang" },
    { code: "SMKI", label: "SMKI" },
  ],
  SURAT: [
    { code: "SURAT_NOTA_DINAS", label: "Nota Dinas" },
    { code: "SURAT_SPD", label: "Surat Perjalanan Dinas" },
    { code: "SURAT_HASIL_PENTEST", label: "Laporan Hasil Pentest" },
    { code: "SURAT_KERENTANAN", label: "Laporan Kerentanan" },
    { code: "SURAT_PERMOHONAN_TI", label: "Form Perubahan IT (RFC)" },
  ],
  IKI: [
    { code: "IKI_INTEGRASI", label: "Integrasi Interoperabilitas" },
    { code: "IKI_PENGELOLAAN", label: "Pengelolaan Aplikasi" },
    { code: "IKI_REKAYASA", label: "Rekayasa Aplikasi" },
    { code: "IKI_SIDEBAR", label: "Sidebar Jabar" },
    { code: "IKI_SMARTJABAR", label: "Smart Jabar" },
    { code: "IKI_SADAJABAR", label: "Sada Jabar" },
  ],
};

const MATRIX_TABS: {
  key: TabType;
  label: string;
  Icon: React.ElementType;
}[] = [
  { key: "MAIN", label: "Modul Utama (5 Layanan)", Icon: LayoutGrid },
  { key: "SURAT", label: "Jenis Surat (Administrasi)", Icon: FileText },
  { key: "IKI", label: "Sub-Modul IKI Report", Icon: Layers },
];

function extractErrorMessage(err: unknown, fallback: string): string {
  if (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    typeof (err as { response?: { data?: { message?: unknown } } }).response
      ?.data?.message === "string"
  ) {
    return (err as { response: { data: { message: string } } }).response.data
      .message;
  }
  return fallback;
}

export default function AdminServiceMatrixPage() {
  const { isSuperAdmin } = useSessionIdentity({ autoFetch: false });
  const { fetchProfile } = useAuthStore();

  const [matrix, setMatrix] = useState<BidangMatrix[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("MAIN");

  useEffect(() => {
    if (!isSuperAdmin) return;
    let active = true;

    api
      .get("/admin/bidang-services")
      .then((res) => {
        if (!active) return;
        if (res.data?.success && Array.isArray(res.data.data)) {
          setMatrix(res.data.data);
        }
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg = extractErrorMessage(
          err,
          "Gagal memuat konfigurasi layanan bidang."
        );
        setError(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isSuperAdmin, refreshKey]);

  const reloadMatrix = () => {
    setLoading(true);
    setError(null);
    setRefreshKey((k) => k + 1);
  };

  const handleToggle = async (
    bidangId: number,
    serviceId: number,
    currentStatus: boolean,
    bidangCode: string,
    serviceName: string
  ) => {
    const key = `${bidangId}-${serviceId}`;
    const newStatus = !currentStatus;
    setUpdatingKey(key);

    try {
      const res = await api.put("/admin/bidang-services", {
        bidang_id: bidangId,
        service_id: serviceId,
        is_enabled: newStatus,
      });

      if (res.data?.success) {
        showToast.success(
          `Layanan "${serviceName}" untuk ${bidangCode}: ${
            newStatus ? "Aktif" : "Nonaktif"
          }`
        );
        setMatrix((prev) =>
          prev.map((b) =>
            b.bidang_id === bidangId
              ? {
                  ...b,
                  services: b.services.map((s) =>
                    s.service_id === serviceId
                      ? { ...s, is_enabled: newStatus }
                      : s
                  ),
                }
              : b
          )
        );
        fetchProfile();
      }
    } catch (err: unknown) {
      showToast.error(
        extractErrorMessage(err, "Gagal memperbarui status layanan.")
      );
    } finally {
      setUpdatingKey(null);
    }
  };

  if (!isSuperAdmin) {
    return (
      <SurfaceCard className="border-[#DCE4F0] p-10 text-center space-y-2.5">
        <span className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center mx-auto">
          <ShieldAlert size={22} aria-hidden="true" />
        </span>
        <h1 className="text-sm font-extrabold text-[#0E2454]">
          Akses Terbatas
        </h1>
        <p className="text-xs text-[#526077] max-w-md mx-auto">
          Konfigurasi Matriks Layanan Bidang hanya tersedia untuk Super Admin.
        </p>
      </SurfaceCard>
    );
  }

  const columns = TAB_COLUMNS[activeTab];

  return (
    <div className="space-y-5">
      <SurfaceCard
        as="section"
        aria-label="Matriks Layanan Bidang"
        className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)]"
      >
        {/* Row 1: Header + Refresh */}
        <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-sm font-extrabold text-[#0E2454] tracking-tight">
              Konfigurasi Matriks Layanan Bidang
            </h1>
            <p className="text-[11px] font-medium text-[#526077] mt-0.5">
              Atur hak akses modul dan sub-layanan untuk seluruh unit kerja
              Diskominfo Provinsi Jawa Barat
            </p>
          </div>

          <button
            type="button"
            onClick={reloadMatrix}
            disabled={loading}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FA] border border-[#DCE4F0] text-[#0E2454] text-xs font-bold cursor-pointer transition-colors disabled:opacity-50 w-fit"
          >
            <RefreshCw
              size={13}
              aria-hidden="true"
              className={loading ? "animate-spin" : ""}
            />
            <span>Muat Ulang</span>
          </button>
        </div>

        {/* Row 2: Underline Tabs */}
        <div
          role="tablist"
          aria-label="Kategori Layanan"
          className="px-4 sm:px-5 bg-[#F8FAFC]/70 border-b border-[#DCE4F0] flex flex-wrap items-center gap-x-1 gap-y-1"
        >
          {MATRIX_TABS.map(({ key, label, Icon }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(key)}
                className={`relative min-h-[42px] px-3 py-2 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
                  isActive
                    ? "text-[#0E2454]"
                    : "text-[#526077] hover:text-[#0E2454]"
                }`}
              >
                <Icon
                  size={14}
                  aria-hidden="true"
                  className={isActive ? "text-[#1B3B82]" : "text-[#64748B]"}
                />
                <span>{label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-2 right-2 bottom-0 h-[2.5px] rounded-full bg-[#0E2454]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Matrix Table */}
        {error ? (
          <div className="px-5 py-12 text-center space-y-3">
            <AlertCircle
              size={24}
              aria-hidden="true"
              className="text-[#B91C1C] mx-auto"
            />
            <p className="text-xs font-semibold text-[#991B1B]">{error}</p>
            <button
              type="button"
              onClick={reloadMatrix}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              <RefreshCw size={13} aria-hidden="true" />
              <span>Coba Lagi</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#526077]">
                  <th className="py-3.5 px-5 font-bold uppercase tracking-wider text-[11px] min-w-[220px]">
                    Bidang / Unit Kerja
                  </th>
                  {columns.map((col) => (
                    <th
                      key={col.code}
                      className="py-3.5 px-4 text-center font-bold uppercase tracking-wider text-[11px] min-w-[145px]"
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={columns.length + 1} className="px-5 py-4">
                        <div className="h-6 rounded-lg bg-[#F1F5F9] animate-pulse" />
                      </td>
                    </tr>
                  ))
                ) : matrix.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      className="px-5 py-12 text-center text-[#526077]"
                    >
                      Data matriks layanan bidang belum tersedia.
                    </td>
                  </tr>
                ) : (
                  matrix.map((b) => (
                    <tr
                      key={b.bidang_id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#EEF3FA] text-[#0E2454] border border-[#CBD5E1] shrink-0">
                            {b.bidang_code}
                          </span>
                          <span className="font-bold text-[#0F172A]">
                            {b.bidang_name}
                          </span>
                        </div>
                      </td>

                      {columns.map((col) => {
                        const svc = b.services.find((s) => s.code === col.code);
                        const isEnabled = svc?.is_enabled ?? false;
                        const key = `${b.bidang_id}-${svc?.service_id}`;
                        const isUpdating = updatingKey === key;

                        return (
                          <td
                            key={col.code}
                            className="py-3.5 px-4 text-center"
                          >
                            {svc ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggle(
                                    b.bidang_id,
                                    svc.service_id,
                                    isEnabled,
                                    b.bidang_code,
                                    col.label
                                  )
                                }
                                disabled={isUpdating}
                                aria-pressed={isEnabled}
                                className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-xl text-[11px] font-bold transition-colors border cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] ${
                                  isEnabled
                                    ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0] hover:bg-[#D1FAE5]"
                                    : "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1] hover:bg-[#E2E8F0]"
                                }`}
                              >
                                {isUpdating ? (
                                  <RefreshCw
                                    size={12}
                                    aria-hidden="true"
                                    className="animate-spin"
                                  />
                                ) : isEnabled ? (
                                  <CheckCircle2 size={13} aria-hidden="true" />
                                ) : (
                                  <XCircle size={13} aria-hidden="true" />
                                )}
                                <span>{isEnabled ? "Aktif" : "Nonaktif"}</span>
                              </button>
                            ) : (
                              <span className="text-[#94A3B8]">-</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
