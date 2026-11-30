"use client";

import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import ConfirmModal from "@/components/ui/ConfirmModal";
import RekamanFormModal from "@/components/smki/RekamanFormModal";
import DaftarRekamanTable from "@/components/smki/daftar-rekaman/DaftarRekamanTable";
import { DaftarRekamanHeader } from "@/components/smki/daftar-rekaman/DaftarRekamanHeader";
import { DaftarRekamanToolbar } from "@/components/smki/daftar-rekaman/DaftarRekamanToolbar";
import { DaftarRekamanExportModal } from "@/components/smki/daftar-rekaman/DaftarRekamanExportModal";
import {
  fetchDaftarRekaman,
  fetchDaftarRekamanLookup,
  createDaftarRekaman,
  updateDaftarRekaman,
  deleteDaftarRekaman,
  downloadDaftarRekamanDocx,
  DaftarRekamanItem,
  HeaderInfo,
  LookupData,
} from "@/services/smki/daftarRekamanService";

const getKlasifikasiBadgeClass = (name?: string) => {
  const k = (name || "").toLowerCase();
  if (k.includes("umum")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800";
  }
  if (k.includes("terbatas")) {
    return "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800";
  }
  if (k.includes("sangat rahasia")) {
    return "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800";
  }
  if (k.includes("rahasia")) {
    return "bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800";
  }
  return "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800";
};

export default function DaftarRekamanPage() {
  const { bidang } = useAuthStore();

  const [items, setItems] = useState<DaftarRekamanItem[]>([]);
  const [headerInfo, setHeaderInfo] = useState<HeaderInfo>({
    no_dokumen: "FR-003/KOM.03.05/SANDIKAMI",
    no_revisi: "1.0",
    tanggal_berlaku: "14 Oktober 2022",
  });
  const [stats, setStats] = useState({
    total_rekaman: 0,
    total_umum: 0,
    total_terbatas: 0,
    total_pemilik: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportNoDokumen, setExportNoDokumen] = useState("FR-003/KOM.03.05/SANDIKAMI");
  const [exportNoRevisi, setExportNoRevisi] = useState("1.0");
  const [exportTanggalBerlaku, setExportTanggalBerlaku] = useState("14 Oktober 2022");

  const [search, setSearch] = useState("");
  const [klasifikasiId, setKlasifikasiId] = useState<string>("");
  const [retensiId, setRetensiId] = useState<string>("");
  const [pemilikId, setPemilikId] = useState<string>("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });

  const [lookups, setLookups] = useState<LookupData>({ klasifikasi: [], retensi: [], pemilik: [] });
  const [isFormOpen, setIsFormOpen] = useState(false);
  useAutoOpenCreateModal(() => setIsFormOpen(true));
  const [selectedItem, setSelectedItem] = useState<DaftarRekamanItem | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<DaftarRekamanItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchDaftarRekaman({
        search,
        klasifikasi_id: klasifikasiId,
        retensi_id: retensiId,
        pemilik_id: pemilikId,
        page,
        per_page: 10,
      });
      if (res.success) {
        setItems(res.data);
        if (res.header) setHeaderInfo(res.header);
        if (res.stats) setStats(res.stats);
        if (res.meta) setMeta(res.meta);
      }
    } catch {
      toast.error("Gagal memuat data rekaman");
    } finally {
      setLoading(false);
    }
  }, [search, klasifikasiId, retensiId, pemilikId, page]);

  const loadLookups = useCallback(async () => {
    try {
      const data = await fetchDaftarRekamanLookup();
      setLookups(data);
    } catch (err) {
      console.error("Gagal memuat lookup rekaman", err);
    }
  }, []);

  useEffect(() => { loadLookups(); }, [loadLookups]);
  useEffect(() => {
    const handleNavBotCreated = (e: Event) => {
      const detail = (e as CustomEvent<{ path?: string }>).detail;
      if (detail?.path === "/smki/daftar-rekaman") {
        loadData();
      }
    };
    window.addEventListener("navbot:data-created", handleNavBotCreated);
    return () => window.removeEventListener("navbot:data-created", handleNavBotCreated);
  }, [loadData]);
  useEffect(() => {
    const timer = setTimeout(() => { loadData(); }, 300);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleOpenExportModal = () => {
    setExportNoDokumen(headerInfo.no_dokumen || "FR-003/KOM.03.05/SANDIKAMI");
    setExportNoRevisi(headerInfo.no_revisi || "1.0");
    setExportTanggalBerlaku(headerInfo.tanggal_berlaku || "14 Oktober 2022");
    setIsExportModalOpen(true);
  };

  const handleDoExport = async () => {
    setExportingDocx(true);
    try {
      const params: Record<string, string | undefined> = {
        no_dokumen: exportNoDokumen || undefined,
        no_revisi: exportNoRevisi || undefined,
        tanggal_berlaku: exportTanggalBerlaku || undefined,
      };
      if (search) params.search = search;
      if (klasifikasiId) params.klasifikasi_id = klasifikasiId;
      if (retensiId) params.retensi_id = retensiId;
      if (pemilikId) params.pemilik_id = pemilikId;

      const blob = await downloadDaftarRekamanDocx(params);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FR-003_Daftar_Rekaman_${new Date().toISOString().slice(0, 10)}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Dokumen FR-003 (.docx) berhasil diunduh!");
      setIsExportModalOpen(false);
    } catch {
      toast.error("Gagal mengunduh dokumen FR-003");
    } finally {
      setExportingDocx(false);
    }
  };

  const handleSaveForm = async (formData: {
    judul: string;
    klasifikasi_id?: number | null;
    retensi_id?: number | null;
    pemilik_id?: number | null;
  }) => {
    if (selectedItem) {
      await updateDaftarRekaman(selectedItem.id, formData);
      toast.success("Data rekaman berhasil diperbarui!");
    } else {
      await createDaftarRekaman(formData);
      toast.success("Data rekaman baru berhasil ditambahkan!");
    }
    loadData();
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleteLoading(true);
    try {
      await deleteDaftarRekaman(itemToDelete.id);
      toast.success("Data rekaman berhasil dihapus!");
      setIsDeleteOpen(false);
      setItemToDelete(null);
      loadData();
    } catch {
      toast.error("Gagal menghapus data rekaman");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-12">
        <DaftarRekamanHeader bidangName={bidang?.name} stats={stats} />

        <DaftarRekamanToolbar
          search={search}
          klasifikasiId={klasifikasiId}
          retensiId={retensiId}
          pemilikId={pemilikId}
          lookups={lookups}
          exportingDocx={exportingDocx}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          onKlasifikasiChange={(val) => { setKlasifikasiId(val); setPage(1); }}
          onRetensiChange={(val) => { setRetensiId(val); setPage(1); }}
          onPemilikChange={(val) => { setPemilikId(val); setPage(1); }}
          onResetFilter={() => {
            setSearch("");
            setKlasifikasiId("");
            setRetensiId("");
            setPemilikId("");
            setPage(1);
          }}
          onOpenExport={handleOpenExportModal}
          onCreate={() => { setSelectedItem(null); setIsFormOpen(true); }}
        />

        <DaftarRekamanTable
          loading={loading}
          items={items}
          meta={meta}
          page={page}
          setPage={setPage}
          getKlasifikasiBadgeClass={getKlasifikasiBadgeClass}
          onEdit={(item) => { setSelectedItem(item); setIsFormOpen(true); }}
          onDeletePrompt={(item) => { setItemToDelete(item); setIsDeleteOpen(true); }}
        />
      </div>

      <RekamanFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveForm}
        initialData={selectedItem}
        lookup={lookups}
      />

      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Konfirmasi Hapus Rekaman"
        message={`Apakah Anda yakin ingin menghapus data rekaman "${itemToDelete?.judul}"? Data yang terhapus tidak dapat dikembalikan.`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        isDanger={true}
        loading={deleteLoading}
      />

      <DaftarRekamanExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        exportNoDokumen={exportNoDokumen}
        setExportNoDokumen={setExportNoDokumen}
        exportNoRevisi={exportNoRevisi}
        setExportNoRevisi={setExportNoRevisi}
        exportTanggalBerlaku={exportTanggalBerlaku}
        setExportTanggalBerlaku={setExportTanggalBerlaku}
        exportingDocx={exportingDocx}
        onExport={handleDoExport}
      />
    </ServiceRouteGuard>
  );
}
