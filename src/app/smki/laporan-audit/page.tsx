"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  getSmkiLaporanAuditList,
  getSmkiLaporanAuditLookup,
  deleteSmkiLaporanAudit,
  exportSmkiLaporanAuditDocx,
  SmkiLaporanAudit,
  SmkiUnitKerja,
  LaporanAuditStats,
} from "@/services/api";
import { LaporanAuditToast, ToastMessage } from "@/components/smki/laporan-audit/LaporanAuditToast";
import { LaporanAuditHeroBanner } from "@/components/smki/laporan-audit/LaporanAuditHeroBanner";
import { LaporanAuditStatsCards } from "@/components/smki/laporan-audit/LaporanAuditStatsCards";
import { LaporanAuditTable } from "@/components/smki/laporan-audit/LaporanAuditTable";
import { LaporanAuditDeleteModal } from "@/components/smki/laporan-audit/LaporanAuditDeleteModal";

export default function LaporanAuditPage() {
  const router = useRouter();

  const [items, setItems] = useState<SmkiLaporanAudit[]>([]);
  const [stats, setStats] = useState<LaporanAuditStats>({
    total_laporan: 0,
    sedang_ditinjau: 0,
    total_draft: 0,
    total_selesai: 0,
  });
  const [unitKerjas, setUnitKerjas] = useState<SmkiUnitKerja[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("Semua Unit");
  const [selectedStatus, setSelectedStatus] = useState("Semua");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [deleteItem, setDeleteItem] = useState<SmkiLaporanAudit | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExportingId, setIsExportingId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const loadLookup = async () => {
      try {
        const res = await getSmkiLaporanAuditLookup();
        if (res.success && res.data?.unit_kerjas) {
          setUnitKerjas(res.data.unit_kerjas);
        }
      } catch (err) {
        console.error("Gagal memuat lookup SMKI Laporan Audit:", err);
      }
    };
    loadLookup();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await getSmkiLaporanAuditList({
        search: search.trim() || undefined,
        unit_kerja: selectedUnit !== "Semua Unit" ? selectedUnit : undefined,
        status: selectedStatus !== "Semua" ? selectedStatus : undefined,
        page: currentPage,
        per_page: 5,
      });

      if (res.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) {
          setTotalPages(res.meta.last_page || 1);
          setTotalItems(res.meta.total || 0);
        }
      }
    } catch (err) {
      console.error("Gagal mengambil data laporan audit:", err);
      showToast("error", "Gagal memuat daftar laporan audit");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, selectedUnit, selectedStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchData();
  };

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteItem) return;
    setIsDeleting(true);
    try {
      const res = await deleteSmkiLaporanAudit(deleteItem.id_laporan_audit);
      if (res.success) {
        showToast("success", res.message || "Laporan audit berhasil dihapus.");
        setDeleteItem(null);
        fetchData();
      } else {
        showToast("error", res.message || "Gagal menghapus laporan audit.");
      }
    } catch (err: any) {
      showToast("error", err?.response?.data?.message || "Terjadi kesalahan saat menghapus.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportDocx = async (e: React.MouseEvent, item: SmkiLaporanAudit) => {
    e.stopPropagation();
    setIsExportingId(item.id_laporan_audit);
    try {
      const blob = await exportSmkiLaporanAuditDocx(item.id_laporan_audit);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FR-006_${item.nomor_laporan}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", `Dokumen FR-006 (${item.nomor_laporan}) berhasil diunduh.`);
    } catch (err) {
      console.error("Gagal mengunduh docx:", err);
      showToast("error", "Gagal mengunduh dokumen Word FR-006.");
    } finally {
      setIsExportingId(null);
    }
  };

  const formatTanggalIndo = (dateStr?: string) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="space-y-6 pb-12">
        <LaporanAuditToast toastMessage={toastMessage} onClose={() => setToastMessage(null)} />
        <LaporanAuditHeroBanner />
        <LaporanAuditStatsCards stats={stats} />

        <div className="flex justify-end">
          <button
            onClick={() => router.push("/smki/laporan-audit/input")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white font-semibold text-sm shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Laporan Audit</span>
          </button>
        </div>

        <LaporanAuditTable
          items={items}
          unitKerjas={unitKerjas}
          isLoading={isLoading}
          search={search}
          selectedUnit={selectedUnit}
          selectedStatus={selectedStatus}
          showFilterDropdown={showFilterDropdown}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          isExportingId={isExportingId}
          onSearchChange={setSearch}
          onSearchSubmit={handleSearchSubmit}
          onUnitChange={(val) => {
            setSelectedUnit(val);
            setCurrentPage(1);
          }}
          onStatusChange={(st) => {
            setSelectedStatus(st);
            setShowFilterDropdown(false);
            setCurrentPage(1);
          }}
          onToggleFilterDropdown={() => setShowFilterDropdown(!showFilterDropdown)}
          onRefresh={fetchData}
          onPageChange={setCurrentPage}
          onNavigate={(path) => router.push(path)}
          onExportDocx={handleExportDocx}
          onDeleteClick={setDeleteItem}
          formatTanggalIndo={formatTanggalIndo}
        />

        <LaporanAuditDeleteModal
          deleteItem={deleteItem}
          isDeleting={isDeleting}
          onCancel={() => setDeleteItem(null)}
          onConfirm={handleDeleteConfirm}
        />
      </div>
    </ServiceRouteGuard>
  );
}
