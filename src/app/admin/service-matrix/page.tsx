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
  FileText,
  Layers,
  LayoutGrid,
} from "lucide-react";
import {
  AdminPageHeader,
  ServiceMatrixTable,
  ServiceMatrixTabs,
  type AdminBidangMatrix,
} from "@/components/admin";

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

  const [matrix, setMatrix] = useState<AdminBidangMatrix[]>([]);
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
      <AdminPageHeader
        title="Konfigurasi Matriks Layanan Bidang"
        description="Atur hak akses modul dan sub-layanan untuk seluruh unit kerja Diskominfo Provinsi Jawa Barat"
        actionLabel="Muat Ulang"
        onAction={reloadMatrix}
        actionIcon={
          <RefreshCw
            aria-hidden="true"
            className={loading ? "size-4 animate-spin" : "size-4"}
          />
        }
        actionLoading={loading}
      />

      <SurfaceCard
        as="section"
        aria-label="Matriks Layanan Bidang"
        className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)]"
      >
        <ServiceMatrixTabs
          tabs={MATRIX_TABS}
          activeKey={activeTab}
          onSelect={(key) => setActiveTab(key as TabType)}
        />
        <ServiceMatrixTable
          matrix={matrix}
          columns={columns}
          loading={loading}
          error={error}
          updatingKey={updatingKey}
          onToggle={handleToggle}
          onRetry={reloadMatrix}
        />
      </SurfaceCard>
    </div>
  );
}