"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/services/api";
import { showToast } from "@/components/ui/Toast";
import { SurfaceCard } from "@/components/atomic";
import { useAuthStore } from "@/store/useAuthStore";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import { RefreshCw } from "lucide-react";
import {
  AdminPageHeader,
  MatrixAccessNotice,
  ServiceMatrixTable,
  ServiceMatrixTabs,
  extractMatrixError,
  MATRIX_TABS,
  MATRIX_TAB_COLUMNS,
  type AdminBidangMatrix,
  type MatrixTabType,
} from "@/components/admin";

export default function AdminServiceMatrixPage() {
  const { isSuperAdmin } = useSessionIdentity({ autoFetch: false });
  const { fetchProfile } = useAuthStore();

  const [matrix, setMatrix] = useState<AdminBidangMatrix[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<MatrixTabType>("MAIN");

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
        setError(
          extractMatrixError(err, "Gagal memuat konfigurasi layanan bidang.")
        );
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
    setRefreshKey((key) => key + 1);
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
          prev.map((bidang) =>
            bidang.bidang_id === bidangId
              ? {
                  ...bidang,
                  services: bidang.services.map((service) =>
                    service.service_id === serviceId
                      ? { ...service, is_enabled: newStatus }
                      : service
                  ),
                }
              : bidang
          )
        );
        fetchProfile();
      }
    } catch (err: unknown) {
      showToast.error(
        extractMatrixError(err, "Gagal memperbarui status layanan.")
      );
    } finally {
      setUpdatingKey(null);
    }
  };

  if (!isSuperAdmin) return <MatrixAccessNotice />;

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
          onSelect={(key) => setActiveTab(key as MatrixTabType)}
        />
        <ServiceMatrixTable
          matrix={matrix}
          columns={MATRIX_TAB_COLUMNS[activeTab]}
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
