"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import {
  getDaftarAsetTiList,
  getDaftarAsetTiLookup,
  createDaftarAsetTi,
  updateDaftarAsetTi,
  deleteDaftarAsetTi,
  exportDaftarAsetTiExcel,
  DaftarAsetTiItem,
  DaftarAsetTiLookupData,
} from "@/services/api";
import AssetFormModal from "@/components/daftar-aset-ti/AssetFormModal";
import AssetDetailModal from "@/components/daftar-aset-ti/AssetDetailModal";
import AssetDeleteModal from "@/components/daftar-aset-ti/AssetDeleteModal";
import AssetExportModal from "@/components/daftar-aset-ti/AssetExportModal";
import {
  AssetHeroAndStats,
  AssetFilterToolbar,
  type AssetStatsSummary,
} from "@/components/daftar-aset-ti/AssetFilterToolbar";
import {
  AssetDataTable,
  type AssetPaginationMeta,
} from "@/components/daftar-aset-ti/AssetDataTable";

const INITIAL_LOOKUPS: DaftarAsetTiLookupData = {
  kategoris: [],
  klasifikasis: [],
  jeniss: [],
  mereks: [],
  tipes: [],
  penyedias: [],
  penanggung_jawabs: [],
  lokasis: [],
};

const INITIAL_META: AssetPaginationMeta = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
  from: 1,
  to: 10,
};

const INITIAL_STATS: AssetStatsSummary = {
  total_aset: 0,
  total_pc: 0,
  total_laptop: 0,
  total_peripheral: 0,
};

function buildAssetQueryParams(
  page: number,
  search: string,
  selectedCategory: string,
  selectedLocation: string
) {
  const params: Record<string, any> = { page, per_page: 10 };
  if (search.trim()) params.search = search.trim();
  if (selectedCategory && selectedCategory !== "Semua Kategori") {
    params.kategori = selectedCategory;
  }
  if (
    selectedLocation &&
    selectedLocation !== "Lokasi Aset" &&
    selectedLocation !== "Semua Lokasi"
  ) {
    params.lokasi = selectedLocation;
  }
  return params;
}

function downloadExcelBlob(blobData: BlobPart) {
  const url = window.URL.createObjectURL(new Blob([blobData]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    `Daftar_Aset_TI_Bidang_APTIKA_${new Date().toISOString().slice(0, 10)}.xlsx`
  );
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export default function DaftarAsetTiPage() {
  const { bidang } = useAuthStore();

  const [items, setItems] = useState<DaftarAsetTiItem[]>([]);
  const [stats, setStats] = useState<AssetStatsSummary>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua Kategori");
  const [selectedLocation, setSelectedLocation] = useState("Lokasi Aset");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<AssetPaginationMeta>(INITIAL_META);
  const [lookups, setLookups] = useState<DaftarAsetTiLookupData>(INITIAL_LOOKUPS);

  const searchParams = useSearchParams();
  const [formModalOpen, setFormModalOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get("action") === "create") {
      setFormModalOpen(true);
    }
  }, [searchParams]);
  const [editingAsset, setEditingAsset] = useState<DaftarAsetTiItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedDetailAsset, setSelectedDetailAsset] = useState<DaftarAsetTiItem | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<DaftarAsetTiItem | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchLookupData = useCallback(async () => {
    try {
      const res = await getDaftarAsetTiLookup();
      if (res?.success && res?.data) setLookups(res.data);
    } catch (err) {
      console.error("Gagal memuat master data aset:", err);
    }
  }, []);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildAssetQueryParams(page, search, selectedCategory, selectedLocation);
      const res = await getDaftarAsetTiList(params);
      if (res?.success) {
        setItems(res.data || []);
        if (res.stats) {
          setStats({
            total_aset: res.stats.total_aset ?? 0,
            total_pc: res.stats.total_pc ?? 0,
            total_laptop: res.stats.total_laptop ?? 0,
            total_peripheral: res.stats.total_peripheral ?? 0,
          });
        }
        if (res.meta) setMeta(res.meta);
      }
    } catch (err) {
      console.error("Gagal memuat daftar aset:", err);
      toast.error("Gagal memuat daftar aset TI");
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedCategory, selectedLocation]);

  useEffect(() => {
    fetchLookupData();
  }, [fetchLookupData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAssets();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchAssets]);

  const handleResetFilter = () => {
    setSearch("");
    setSelectedCategory("Semua Kategori");
    setSelectedLocation("Lokasi Aset");
    setPage(1);
  };

  const handleSaveAsset = async (formData: any) => {
    setActionLoading(true);
    try {
      if (editingAsset) {
        await updateDaftarAsetTi(editingAsset.id, formData);
        toast.success("Data aset berhasil diperbarui");
      } else {
        await createDaftarAsetTi(formData);
        toast.success("Data aset baru berhasil ditambahkan");
      }
      setFormModalOpen(false);
      setEditingAsset(null);
      fetchAssets();
      fetchLookupData();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal menyimpan data aset");
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!assetToDelete) return;
    setActionLoading(true);
    try {
      await deleteDaftarAsetTi(assetToDelete.id);
      toast.success("Data aset berhasil dihapus");
      setDeleteModalOpen(false);
      setAssetToDelete(null);
      fetchAssets();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal menghapus data aset");
    } finally {
      setActionLoading(false);
    }
  };

  const handleExecuteExport = async (options: {
    export_mode: "all" | "filtered";
    date_from?: string;
    date_to?: string;
  }) => {
    setExportLoading(true);
    try {
      const filterParams =
        options.export_mode === "filtered"
          ? buildAssetQueryParams(1, search, selectedCategory, selectedLocation)
          : {};
      const params: Record<string, any> = {
        ...filterParams,
        export_mode: options.export_mode,
        date_from: options.date_from,
        date_to: options.date_to,
      };
      delete params.page;
      delete params.per_page;

      const blobData = await exportDaftarAsetTiExcel(params);
      downloadExcelBlob(blobData);
      toast.success("Berkas Excel berhasil diekspor");
      setExportModalOpen(false);
    } catch {
      toast.error("Gagal mengekspor data ke Excel");
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-12">
        <AssetHeroAndStats
          bidangName={bidang?.name}
          stats={stats}
          totalFromMeta={meta.total}
        />

        <AssetFilterToolbar
          search={search}
          selectedCategory={selectedCategory}
          selectedLocation={selectedLocation}
          lookups={lookups}
          exportLoading={exportLoading}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          onCategoryChange={(val) => {
            setSelectedCategory(val);
            setPage(1);
          }}
          onLocationChange={(val) => {
            setSelectedLocation(val);
            setPage(1);
          }}
          onReset={handleResetFilter}
          onOpenExport={() => setExportModalOpen(true)}
          onOpenCreate={() => {
            fetchLookupData();
            setEditingAsset(null);
            setFormModalOpen(true);
          }}
        />

        <AssetDataTable
          items={items}
          meta={meta}
          loading={loading}
          onResetFilter={handleResetFilter}
          onOpenDetail={(item) => {
            setSelectedDetailAsset(item);
            setDetailModalOpen(true);
          }}
          onOpenEdit={(item) => {
            fetchLookupData();
            setEditingAsset(item);
            setFormModalOpen(true);
          }}
          onOpenDelete={(item) => {
            setAssetToDelete(item);
            setDeleteModalOpen(true);
          }}
          onPageChange={setPage}
        />

        <AssetFormModal
          isOpen={formModalOpen}
          onClose={() => {
            setFormModalOpen(false);
            setEditingAsset(null);
          }}
          onSubmit={handleSaveAsset}
          initialData={editingAsset}
          lookups={lookups}
          loading={actionLoading}
        />

        <AssetDetailModal
          isOpen={detailModalOpen}
          onClose={() => {
            setDetailModalOpen(false);
            setSelectedDetailAsset(null);
          }}
          asset={selectedDetailAsset}
        />

        <AssetDeleteModal
          isOpen={deleteModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setAssetToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
          loading={actionLoading}
        />

        <AssetExportModal
          isOpen={exportModalOpen}
          onClose={() => setExportModalOpen(false)}
          onExport={handleExecuteExport}
          loading={exportLoading}
        />
      </div>
    </ServiceRouteGuard>
  );
}
