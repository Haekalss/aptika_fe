"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  KomunikasiItem,
  HeaderInfoFR010,
  fetchKomunikasiList,
  createKomunikasi,
  updateKomunikasi,
  deleteKomunikasi,
  updateKomunikasiHeader,
} from "@/services/smki/komunikasiService";
import { exportKomunikasiToPdf, exportKomunikasiToExcel } from "@/utils/smkiKomunikasiExport";
import KomunikasiFormModal from "@/components/smki/KomunikasiFormModal";
import KomunikasiDetailModal from "@/components/smki/KomunikasiDetailModal";
import KomunikasiDeleteModal from "@/components/smki/KomunikasiDeleteModal";
import HeaderFormModal from "@/components/smki/HeaderFormModal";
import KomunikasiHeroBanner from "@/components/smki/komunikasi/KomunikasiHeroBanner";
import KomunikasiToolbar from "@/components/smki/komunikasi/KomunikasiToolbar";
import KomunikasiTableCard from "@/components/smki/komunikasi/KomunikasiTableCard";
import KomunikasiExportModal from "@/components/smki/komunikasi/KomunikasiExportModal";

const PERIODS = ["2022", "2023", "2024", "2025", "2026"];
const KLASIFIKASI_FILTER = ["Semua klasifikasi", "Internal", "Terbatas", "Publik", "Rahasia"];

export default function KomunikasiFR010Page() {
  const [internalItems, setInternalItems] = useState<KomunikasiItem[]>([]);
  const [eksternalItems, setEksternalItems] = useState<KomunikasiItem[]>([]);
  const [headerInfo, setHeaderInfo] = useState<HeaderInfoFR010>({
    no_dokumen: "FR-010/KOM.03.05/SANDIKAMI",
    no_revisi: "1.1",
    tanggal_berlaku: "07 Juli 2022",
    periode: "2026",
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedKlasifikasi, setSelectedKlasifikasi] = useState("Semua klasifikasi");
  const [selectedPeriode, setSelectedPeriode] = useState("2026");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isHeaderModalOpen, setIsHeaderModalOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<KomunikasiItem | null>(null);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportType, setExportType] = useState<"pdf" | "excel" | null>(null);
  const [exportData, setExportData] = useState<HeaderInfoFR010>(headerInfo);
  const [isExporting, setIsExporting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetchKomunikasiList({
        search,
        klasifikasi: selectedKlasifikasi,
        periode: selectedPeriode,
      });
      if (res.success) {
        setInternalItems(res.internal);
        setEksternalItems(res.eksternal);
        setHeaderInfo(res.header);
      }
    } catch {
      toast.error("Gagal memuat data komunikasi SMKI.");
    } finally {
      setLoading(false);
    }
  }, [search, selectedKlasifikasi, selectedPeriode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (data: Omit<KomunikasiItem, "id" | "created_at" | "updated_at">) => {
    try {
      await createKomunikasi(data);
      toast.success("Data komunikasi berhasil ditambahkan!");
      loadData();
    } catch (e: any) {
      toast.error(e?.message || "Gagal menambahkan data");
      throw e;
    }
  };

  const handleUpdate = async (data: Omit<KomunikasiItem, "id" | "created_at" | "updated_at">) => {
    if (!activeItem) return;
    try {
      await updateKomunikasi(activeItem.id, data);
      toast.success("Perubahan data komunikasi berhasil disimpan!");
      loadData();
    } catch (e: any) {
      toast.error(e?.message || "Gagal menyimpan perubahan");
      throw e;
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteKomunikasi(id);
      toast.success("Data komunikasi berhasil dihapus.");
      loadData();
    } catch (e: any) {
      toast.error(e?.message || "Gagal menghapus data");
      throw e;
    }
  };

  const openExportModal = (type: "pdf" | "excel") => {
    setExportType(type);
    setExportData({ ...headerInfo, periode: selectedPeriode });
    setIsExportModalOpen(true);
  };

  const processExport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsExporting(true);
    try {
      const res = await fetchKomunikasiList({
        search: "",
        klasifikasi: "Semua klasifikasi",
        periode: exportData.periode,
      });
      if (!res.success) return;

      const payload = {
        header: exportData,
        internalItems: res.internal,
        eksternalItems: res.eksternal,
      };
      if (exportType === "pdf") {
        await exportKomunikasiToPdf(payload);
        toast.success(`Dokumen PDF Periode ${exportData.periode} berhasil diunduh.`);
      } else {
        await exportKomunikasiToExcel(payload);
        toast.success(`Dokumen Excel Periode ${exportData.periode} berhasil diunduh.`);
      }

      setHeaderInfo(exportData);
      if (selectedPeriode !== exportData.periode) {
        setSelectedPeriode(exportData.periode);
      }
      setIsExportModalOpen(false);
    } catch {
      toast.error("Gagal melakukan proses ekspor.");
    } finally {
      setIsExporting(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedKlasifikasi("Semua klasifikasi");
    setSelectedPeriode("2026");
  };

  const handleUpdateHeader = async (data: Partial<HeaderInfoFR010>) => {
    try {
      const res = await updateKomunikasiHeader({
        ...headerInfo,
        ...data,
        periode: selectedPeriode,
      } as HeaderInfoFR010);
      setHeaderInfo(res);
      toast.success("Metadata dan penanda tangan berhasil disimpan.");
      loadData();
    } catch (e: any) {
      toast.error(e?.message || "Gagal menyimpan metadata");
      throw e;
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-5 md:gap-6 w-full text-slate-800 dark:text-slate-100">
        <KomunikasiHeroBanner />
        <KomunikasiToolbar
          search={search}
          onSearchChange={setSearch}
          selectedKlasifikasi={selectedKlasifikasi}
          onKlasifikasiChange={setSelectedKlasifikasi}
          selectedPeriode={selectedPeriode}
          onPeriodeChange={setSelectedPeriode}
          klasifikasiOptions={KLASIFIKASI_FILTER}
          periodeOptions={PERIODS}
          onResetFilters={resetFilters}
          onOpenExportModal={openExportModal}
          onOpenAddModal={() => {
            setActiveItem(null);
            setIsAddModalOpen(true);
          }}
          onOpenHeaderModal={() => setIsHeaderModalOpen(true)}
        />

        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3 rounded-[20px] bg-white dark:bg-[#0d1d36] border border-slate-200/60 dark:border-slate-800">
            <Loader2 size={32} className="animate-spin text-[#0f8b58]" />
            <p className="text-[14px] font-semibold text-slate-500">Memuat data komunikasi SMKI...</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <KomunikasiTableCard
              title="Daftar Komunikasi Internal SMKI"
              emptyMessage="Belum ada data komunikasi internal untuk filter ini."
              badgeVariant="emerald"
              items={internalItems}
              onReload={loadData}
              onView={(item) => { setActiveItem(item); setIsDetailModalOpen(true); }}
              onEdit={(item) => { setActiveItem(item); setIsEditModalOpen(true); }}
              onDelete={(item) => { setActiveItem(item); setIsDeleteModalOpen(true); }}
            />
            <KomunikasiTableCard
              title="Daftar Komunikasi Eksternal SMKI"
              emptyMessage="Belum ada data komunikasi eksternal untuk filter ini."
              badgeVariant="blue"
              items={eksternalItems}
              onReload={loadData}
              onView={(item) => { setActiveItem(item); setIsDetailModalOpen(true); }}
              onEdit={(item) => { setActiveItem(item); setIsEditModalOpen(true); }}
              onDelete={(item) => { setActiveItem(item); setIsDeleteModalOpen(true); }}
            />
          </div>
        )}
      </div>

      <KomunikasiExportModal
        isOpen={isExportModalOpen}
        exportType={exportType}
        exportData={exportData}
        periodeOptions={PERIODS}
        isExporting={isExporting}
        onChange={setExportData}
        onClose={() => setIsExportModalOpen(false)}
        onSubmit={processExport}
      />
      <HeaderFormModal
        isOpen={isHeaderModalOpen}
        initialData={{ ...headerInfo, periode: selectedPeriode }}
        onClose={() => setIsHeaderModalOpen(false)}
        onSubmit={handleUpdateHeader}
      />
      <KomunikasiFormModal
        isOpen={isAddModalOpen}
        mode="add"
        currentPeriode={selectedPeriode}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreate}
      />
      <KomunikasiFormModal
        isOpen={isEditModalOpen}
        mode="edit"
        initialData={activeItem}
        currentPeriode={selectedPeriode}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleUpdate}
      />
      <KomunikasiDetailModal
        isOpen={isDetailModalOpen}
        item={activeItem}
        header={headerInfo}
        onClose={() => setIsDetailModalOpen(false)}
        onEdit={(it) => { setActiveItem(it); setIsEditModalOpen(true); }}
      />
      <KomunikasiDeleteModal
        isOpen={isDeleteModalOpen}
        item={activeItem}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
      />
    </ServiceRouteGuard>
  );
}
