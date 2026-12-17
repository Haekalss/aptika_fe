"use client";

import { notifyAlert } from "@/components/ui/Toast";
import { useState, useEffect, useCallback, useMemo } from "react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import {
  getLaporanKerusakanList,
  getLaporanKerusakanLookup,
  createLaporanKerusakan,
  updateLaporanKerusakan,
  deleteLaporanKerusakan,
  validateLaporanKerusakan,
  exportLaporanKerusakanDocx,
  exportBatchLaporanKerusakanDocx,
  LaporanKerusakanItem,
  LaporanKerusakanStats,
  DataCenterAssetItem,
} from "@/services/api";
import { HeaderBanner } from "@/components/smki/laporan-kerusakan/organisms/HeaderBanner";
import { LaporanStatsGrid } from "@/components/smki/laporan-kerusakan/organisms/LaporanStatsGrid";
import { LaporanToolbar } from "@/components/smki/laporan-kerusakan/organisms/LaporanToolbar";
import { LaporanTable } from "@/components/smki/laporan-kerusakan/organisms/LaporanTable";
import { DetailModal } from "@/components/smki/laporan-kerusakan/organisms/DetailModal";
import { LaporanFormModal } from "@/components/smki/laporan-kerusakan/organisms/LaporanFormModal";

interface UserOption {
  id: number;
  name: string;
  role?: string;
  email?: string;
}

const downloadBlob = (blobData: BlobPart, fileName: string) => {
  const url = window.URL.createObjectURL(new Blob([blobData]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export default function SmkiLaporanKerusakanPage() {
  const { user, isAdminAptika } = useAuthStore();
  const isSupervisor = user?.role === "admin" || isAdminAptika;

  const [reports, setReports] = useState<LaporanKerusakanItem[]>([]);
  const [stats, setStats] = useState<LaporanKerusakanStats>({ total: 0, baru: 0, diproses: 0, selesai: 0 });
  const [assets, setAssets] = useState<DataCenterAssetItem[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [defaultMeta, setDefaultMeta] = useState<{ no_dokumen?: string; no_revisi?: string; tanggal_berlaku?: string } | undefined>(undefined);
  const [supervisors, setSupervisors] = useState<UserOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [tanggalFilter, setTanggalFilter] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isExportingBatch, setIsExportingBatch] = useState<boolean>(false);

  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [formEditItem, setFormEditItem] = useState<LaporanKerusakanItem | null>(null);
  const [selectedReport, setSelectedReport] = useState<LaporanKerusakanItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);

  const sortedReports = useMemo(() => {
    return [...reports].sort((a, b) => {
      const dateA = new Date(`${a.tanggal || ""} ${a.jam || "00:00"}`).getTime();
      const dateB = new Date(`${b.tanggal || ""} ${b.jam || "00:00"}`).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });
  }, [reports, sortOrder]);

  useEffect(() => {
    async function loadLookup() {
      try {
        const res = await getLaporanKerusakanLookup();
        if (!res?.data) return;
        setAssets(res.data.assets || []);
        setUsers(res.data.users || []);
        setSupervisors(res.data.supervisors || []);
        if (res.data.default_meta) setDefaultMeta(res.data.default_meta);
      } catch (err) {
        console.error("Gagal memuat lookup data:", err);
      }
    }
    loadLookup();
  }, []);

  const fetchReports = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await getLaporanKerusakanList({
        status: statusFilter !== "all" ? statusFilter : undefined,
        search: searchQuery.trim() !== "" ? searchQuery : undefined,
        tanggal: tanggalFilter !== "" ? tanggalFilter : undefined,
      });

      if (res?.data) setReports(res.data);
      if (res?.stats) setStats(res.stats);
    } catch (err) {
      console.error("Gagal memuat daftar laporan kerusakan:", err);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, searchQuery, tanggalFilter]);

  useEffect(() => {
    const timer = setTimeout(() => fetchReports(), 250);
    return () => clearTimeout(timer);
  }, [fetchReports]);

  const handleExportSingle = async (report: LaporanKerusakanItem) => {
    if (!report.id) return;
    if (report.status !== "Closed") {
      notifyAlert("Dokumen belum dapat diekspor. Laporan harus divalidasi dan disahkan (Closed) terlebih dahulu oleh Supervisor.");
      return;
    }
    try {
      const blob = await exportLaporanKerusakanDocx(report.id);
      const safeNum = (report.nomor_laporan || "FR-024").replace(/[^a-zA-Z0-9_\-]/g, "_");
      downloadBlob(blob, `FR-024_${safeNum}.docx`);
    } catch (err: unknown) {
      console.error("Gagal mengekspor dokumen:", err);
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Gagal mengekspor dokumen. Pastikan laporan telah disahkan.";
      notifyAlert(errorMsg);
    }
  };

  const handleExportBatch = async () => {
    try {
      setIsExportingBatch(true);
      const blob = await exportBatchLaporanKerusakanDocx({
        search: searchQuery.trim() !== "" ? searchQuery : undefined,
      });
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadBlob(blob, `Rekapitulasi_Laporan_${dateStr}.docx`);
    } catch (err: unknown) {
      console.error("Gagal mengekspor data:", err);
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Gagal mengekspor data. Pastikan terdapat laporan yang telah disahkan (Closed).";
      notifyAlert(errorMsg);
    } finally {
      setIsExportingBatch(false);
    }
  };

  const handleOpenCreate = () => {
    setFormEditItem(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (item: LaporanKerusakanItem) => {
    if (item.status === "Closed" && !isSupervisor) {
      notifyAlert("Laporan kerusakan ini telah divalidasi dan disahkan (Closed) oleh Supervisor. Anda tidak dapat mengubah data ini.");
      return;
    }
    setFormEditItem(item);
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = async (data: Partial<LaporanKerusakanItem>, autoExport?: boolean) => {
    let savedItem: LaporanKerusakanItem | null = null;
    if (data.id) {
      const res = await updateLaporanKerusakan(data.id, data);
      savedItem = res?.data || data;
      notifyAlert("Laporan kerusakan berhasil diperbarui!");
    } else {
      const res = await createLaporanKerusakan(data);
      savedItem = res?.data || data;
      notifyAlert("Laporan kerusakan baru berhasil dikirim!");
    }

    if (autoExport && savedItem?.id) {
      await handleExportSingle(savedItem);
    }
    fetchReports();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus laporan kerusakan ini?")) return;
    try {
      await deleteLaporanKerusakan(id);
      fetchReports();
    } catch (err) {
      console.error("Gagal menghapus laporan kerusakan:", err);
      notifyAlert("Gagal menghapus laporan kerusakan.");
    }
  };

  const handleValidate = async (valid: boolean, catatan: string) => {
    if (!selectedReport?.id) return;
    try {
      await validateLaporanKerusakan(selectedReport.id, { valid, catatan_validasi: catatan });
      notifyAlert(valid ? "Laporan telah disetujui (Closed)." : "Laporan ditolak dan dikembalikan ke teknisi.");
      setIsDetailOpen(false);
      fetchReports();
    } catch (err) {
      console.error("Gagal memproses validasi laporan:", err);
      notifyAlert("Gagal memproses validasi laporan.");
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="space-y-6 pb-12">
        <HeaderBanner
          title="Laporan Kerusakan Data Center"
          subtitle="Pantau, tangani, dan validasi rekaman insiden kerusakan aset fisik dan perangkat jaringan Data Center."
        />

        <LaporanStatsGrid stats={stats} />

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <LaporanToolbar
            isSupervisor={isSupervisor}
            isExportingBatch={isExportingBatch}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            tanggalFilter={tanggalFilter}
            onSearchChange={setSearchQuery}
            onStatusChange={setStatusFilter}
            onTanggalChange={setTanggalFilter}
            onExportBatch={handleExportBatch}
            onOpenCreate={handleOpenCreate}
          />

          <LaporanTable
            reports={sortedReports}
            isLoading={isLoading}
            onEdit={handleEdit}
            onDetail={(item) => {
              setSelectedReport(item);
              setIsDetailOpen(true);
            }}
            onDelete={isSupervisor ? handleDelete : undefined}
            onExport={handleExportSingle}
            isSupervisor={isSupervisor}
            sortOrder={sortOrder}
            onToggleSort={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
          />

          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/30">
            <span>Menampilkan 1-{reports.length} dari {stats.total} laporan</span>
            <span className="font-medium text-slate-400">Total data tercatat: {stats.total} item</span>
          </div>
        </div>

        <LaporanFormModal
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          onSubmit={handleFormSubmit}
          editItem={formEditItem}
          assets={assets}
          users={users}
          supervisors={supervisors}
          isSupervisor={isSupervisor}
          defaultMeta={defaultMeta}
        />

        <DetailModal
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          report={selectedReport}
          isSupervisor={isSupervisor}
          onValidate={handleValidate}
          onExport={handleExportSingle}
        />
      </div>
    </ServiceRouteGuard>
  );
}
