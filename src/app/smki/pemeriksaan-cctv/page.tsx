"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Search, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import ConfirmModal from "@/components/ui/ConfirmModal";
import PemeriksaanCctvFormModal from "@/components/smki/PemeriksaanCctvFormModal";
import PemeriksaanCctvDetailModal from "@/components/smki/PemeriksaanCctvDetailModal";
import PemeriksaanCctvExportModal from "@/components/smki/PemeriksaanCctvExportModal";
import { CctvHeroBanner } from "@/components/smki/pemeriksaan-cctv/organisms/CctvHeroBanner";
import { CctvStatsGrid } from "@/components/smki/pemeriksaan-cctv/organisms/CctvStatsGrid";
import { CctvTable } from "@/components/smki/pemeriksaan-cctv/organisms/CctvTable";
import {
  fetchPemeriksaanList, fetchPemeriksaanDetail, createPemeriksaan, updatePemeriksaan, deletePemeriksaan,
  downloadPemeriksaanDocx, LINGKUP_OPTIONS, PemeriksaanCctv, PemeriksaanFormPayload,
} from "@/services/smki/pemeriksaanCctvService";

const kode = (id: number) => `PMK-${String(id).padStart(3, "0")}`;

const errMsg = (err: any, fallback: string) => {
  const data = err?.response?.data;
  if (data?.errors) return Object.values(data.errors).flat()[0] as string;
  return data?.message || fallback;
};

export default function PemeriksaanCctvPage() {
  const { bidang } = useAuthStore();

  const [items, setItems] = useState<PemeriksaanCctv[]>([]);
  const [stats, setStats] = useState({ total_pemeriksaan: 0, total_cctv: 0, cctv_berfungsi: 0, cctv_bermasalah: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [lingkup, setLingkup] = useState("");
  const [kondisi, setKondisi] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });

  const [isFormOpen, setIsFormOpen] = useState(false);
  useAutoOpenCreateModal(() => setIsFormOpen(true));
  const [selectedItem, setSelectedItem] = useState<PemeriksaanCctv | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<PemeriksaanCctv | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<PemeriksaanCctv | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [exportTarget, setExportTarget] = useState<PemeriksaanCctv | null>(null);
  const [exporting, setExporting] = useState(false);
  const [noDokumen, setNoDokumen] = useState("");
  const [noRevisi, setNoRevisi] = useState("");
  const [tanggalBerlaku, setTanggalBerlaku] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPemeriksaanList({
        search: search || undefined, lingkup: lingkup || undefined, kondisi: kondisi || undefined, page, per_page: 10,
      });
      if (res.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) setMeta(res.meta);
      }
    } catch {
      toast.error("Gagal memuat data pemeriksaan CCTV");
    } finally {
      setLoading(false);
    }
  }, [search, lingkup, kondisi, page]);

  useEffect(() => {
    const t = setTimeout(() => loadData(), 300);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleReset = () => { setSearch(""); setLingkup(""); setKondisi(""); setPage(1); };

  const openDetail = async (item: PemeriksaanCctv) => {
    try {
      const res = await fetchPemeriksaanDetail(item.id);
      setDetailItem(res.data);
      setIsDetailOpen(true);
    } catch {
      toast.error("Data pemeriksaan tidak ditemukan");
    }
  };

  const openEdit = async (item: PemeriksaanCctv) => {
    try {
      const res = await fetchPemeriksaanDetail(item.id);
      setSelectedItem(res.data);
      setIsFormOpen(true);
    } catch {
      toast.error("Data pemeriksaan tidak ditemukan");
    }
  };

  const handleSave = async (data: PemeriksaanFormPayload) => {
    try {
      if (selectedItem) {
        await updatePemeriksaan(selectedItem.id, data);
        toast.success("Data pemeriksaan CCTV berhasil diperbarui!");
      } else {
        await createPemeriksaan(data);
        toast.success("Data pemeriksaan CCTV berhasil disimpan!");
      }
      loadData();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menyimpan data pemeriksaan"));
      throw err;
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleteLoading(true);
    try {
      await deletePemeriksaan(itemToDelete.id);
      toast.success("Data pemeriksaan CCTV berhasil dihapus!");
      setIsDeleteOpen(false);
      setItemToDelete(null);
      loadData();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menghapus data pemeriksaan"));
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExport = async () => {
    if (!exportTarget) return;
    setExporting(true);
    try {
      const blob = await downloadPemeriksaanDocx(exportTarget.id, {
        no_dokumen: noDokumen.trim() || undefined,
        no_revisi: noRevisi.trim() || undefined,
        tanggal_berlaku: tanggalBerlaku.trim() || undefined,
      });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FR-037_Checklist_CCTV_${exportTarget.tanggal_pemeriksaan}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Dokumen FR-037 (.docx) berhasil diunduh!");
      setExportTarget(null);
    } catch {
      toast.error("Gagal mencetak dokumen. Silakan coba beberapa saat lagi.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-12">
        <CctvHeroBanner bidangName={bidang?.name} />
        <CctvStatsGrid stats={stats} />

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Cari kode/nama/lokasi CCTV, perangkat perekaman, atau pemeriksa..."
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>
            <select value={lingkup} onChange={(e) => { setLingkup(e.target.value); setPage(1); }} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40">
              <option value="">Semua Lingkup</option>
              {LINGKUP_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <select value={kondisi} onChange={(e) => { setKondisi(e.target.value); setPage(1); }} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40">
              <option value="">Semua Kondisi</option>
              <option value="bermasalah">Ada CCTV bermasalah</option>
              <option value="normal">Semua normal</option>
            </select>
            <button onClick={handleReset} className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800">
              <RotateCcw size={14} /> Reset Filter
            </button>
            <button onClick={() => { setSelectedItem(null); setIsFormOpen(true); }} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm">
              <Plus size={16} /> Tambah Pemeriksaan
            </button>
          </div>
        </div>

        <CctvTable
          items={items}
          loading={loading}
          hasFilter={Boolean(search || lingkup || kondisi)}
          meta={meta}
          onPageChange={setPage}
          onOpenDetail={openDetail}
          onOpenEdit={openEdit}
          onExport={setExportTarget}
          onDelete={(item) => { setItemToDelete(item); setIsDeleteOpen(true); }}
        />
      </div>

      <PemeriksaanCctvFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSave={handleSave} initialData={selectedItem} />
      <PemeriksaanCctvDetailModal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} data={detailItem} />
      <PemeriksaanCctvExportModal
        isOpen={!!exportTarget}
        onClose={() => setExportTarget(null)}
        onExport={handleExport}
        loading={exporting}
        noDokumen={noDokumen} setNoDokumen={setNoDokumen}
        noRevisi={noRevisi} setNoRevisi={setNoRevisi}
        tanggalBerlaku={tanggalBerlaku} setTanggalBerlaku={setTanggalBerlaku}
      />
      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Konfirmasi Hapus Data"
        message={`Apakah Anda yakin ingin menghapus data pemeriksaan ${itemToDelete ? kode(itemToDelete.id) : ""}? Seluruh rincian CCTV di dalamnya akan ikut terhapus dan tindakan ini tidak dapat dibatalkan.`}
      />
    </ServiceRouteGuard>
  );
}
