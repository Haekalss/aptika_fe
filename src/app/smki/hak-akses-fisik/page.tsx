"use client";

import React, { useEffect, useState } from "react";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import { ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import {
  getHakAksesFisikList,
  getHakAksesFisikLookup,
  deleteHakAksesFisik,
  exportHakAksesFisikDocx,
  HakAksesFisikItem,
  HakAksesFisikLookupData,
} from "@/services/api";
import { HakAksesFisikTable } from "@/components/smki/hak-akses-fisik/HakAksesFisikTable";
import { HakAksesFisikStats } from "@/components/smki/hak-akses-fisik/HakAksesFisikStats";
import { HakAksesFisikToolbar } from "@/components/smki/hak-akses-fisik/HakAksesFisikToolbar";
import { HakAksesFisikDeleteModal } from "@/components/smki/hak-akses-fisik/HakAksesFisikDeleteModal";
import HakAksesFisikFormModal from "@/components/smki/hak-akses-fisik/HakAksesFisikFormModal";
import HakAksesFisikExportModal from "@/components/smki/hak-akses-fisik/HakAksesFisikExportModal";
import HakAksesFisikPreviewModal from "@/components/smki/hak-akses-fisik/HakAksesFisikPreviewModal";

export default function HakAksesFisikPage() {
  const [items, setItems] = useState<HakAksesFisikItem[]>([]);
  const [stats, setStats] = useState({ total: 0, hari_ini: 0, dihapus: 0 });
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [lookups, setLookups] = useState<HakAksesFisikLookupData | null>(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  useAutoOpenCreateModal(() => setIsFormOpen(true));
  const [editingItem, setEditingItem] = useState<HakAksesFisikItem | null>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportSingleId, setExportSingleId] = useState<number | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<HakAksesFisikItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HakAksesFisikItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLookups = async () => {
    try {
      const res = await getHakAksesFisikLookup();
      if (res?.success) setLookups(res.data);
    } catch (err) {
      console.error("Gagal memuat lookup hak akses fisik:", err);
    }
  };

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await getHakAksesFisikList({
        search: search || undefined,
        page,
        per_page: 10,
      });
      if (res?.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) setMeta(res.meta);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal memuat daftar pengajuan hak akses fisik.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLookups();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchList(), 250);
    return () => clearTimeout(timer);
  }, [search, page]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: HakAksesFisikItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleOpenPreview = (item: HakAksesFisikItem) => {
    setPreviewItem(item);
    setIsPreviewOpen(true);
  };

  const handleDirectDownload = async (item: HakAksesFisikItem) => {
    try {
      const blob = await exportHakAksesFisikDocx({ id: item.id });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FR-019_${(item.nama_pemohon || "Dokumen").replace(/\s+/g, "_")}.docx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Dokumen Word (.docx) berhasil diunduh!");
    } catch {
      toast.error("Gagal mengunduh dokumen Word.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    try {
      await deleteHakAksesFisik(deleteTarget.id);
      toast.success("Data pengajuan berhasil dihapus.");
      setDeleteTarget(null);
      fetchList();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal menghapus data pengajuan.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <HakAksesFisikStats stats={stats} />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <HakAksesFisikToolbar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          onExportClick={() => {
            setExportSingleId(null);
            setIsExportOpen(true);
          }}
          onCreateClick={handleOpenCreate}
        />

        <HakAksesFisikTable
          items={items}
          loading={loading}
          meta={meta}
          onDownload={handleDirectDownload}
          onPreview={handleOpenPreview}
          onEdit={handleOpenEdit}
          onDelete={setDeleteTarget}
        />

        {meta.last_page > 1 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <div>
              Menampilkan halaman <strong>{meta.current_page}</strong> dari <strong>{meta.last_page}</strong> ({meta.total} data)
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={meta.current_page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={meta.current_page >= meta.last_page}
                onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      <HakAksesFisikFormModal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchList}
        item={editingItem}
        lookups={lookups}
      />

      <HakAksesFisikExportModal
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        singleId={exportSingleId}
        defaultHeader={lookups?.default_header}
      />

      <HakAksesFisikPreviewModal
        open={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        data={previewItem}
      />

      <HakAksesFisikDeleteModal
        deleteTarget={deleteTarget}
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
