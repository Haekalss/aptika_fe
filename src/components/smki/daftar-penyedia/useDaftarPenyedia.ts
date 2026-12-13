"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  fetchPenyedia,
  fetchPenyediaLookup,
  createPenyedia,
  updatePenyedia,
  deletePenyedia,
  downloadPenyediaDocx,
  PenyediaItem,
  LookupData,
  PenyediaFormPayload,
} from "@/services/smki/daftarPenyediaService";

export function useDaftarPenyedia() {
  const [items, setItems] = useState<PenyediaItem[]>([]);
  const [stats, setStats] = useState({
    total_penyedia: 0,
    ba_lengkap: 0,
    ba_menunggu: 0,
    scope_berbeda: 0,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [ruangLingkupId, setRuangLingkupId] = useState("");
  const [beritaAcara, setBeritaAcara] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [lookup, setLookup] = useState<LookupData>({ kategori: [], ruang_lingkup: [] });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PenyediaItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<PenyediaItem | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<PenyediaItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportNoDokumen, setExportNoDokumen] = useState("FR-020/KOM.03.05/SANDIKAMI");
  const [exportNoRevisi, setExportNoRevisi] = useState("1.0");
  const [exportTanggalBerlaku, setExportTanggalBerlaku] = useState("");
  const [exportPeriode, setExportPeriode] = useState(String(new Date().getFullYear()));

  const loadLookup = useCallback(async () => {
    try {
      const data = await fetchPenyediaLookup();
      setLookup(data);
    } catch (err) {
      console.error("Gagal memuat master kategori/ruang lingkup", err);
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPenyedia({
        search: search || undefined,
        ruang_lingkup_id: ruangLingkupId || undefined,
        berita_acara: beritaAcara || undefined,
        page,
        per_page: 10,
      });
      if (res.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) setMeta(res.meta);
      }
    } catch {
      toast.error("Gagal memuat data penyedia barang/jasa");
    } finally {
      setLoading(false);
    }
  }, [search, ruangLingkupId, beritaAcara, page]);

  useEffect(() => { loadLookup(); }, [loadLookup]);
  useEffect(() => {
    const t = setTimeout(() => loadData(), 300);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleResetFilter = () => {
    setSearch("");
    setRuangLingkupId("");
    setBeritaAcara("");
    setPage(1);
  };

  const pageIds = items.map((i) => i.id);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const somePageSelected = pageIds.some((id) => selectedIds.includes(id));

  const toggleSelect = (id: number) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleSelectPage = () =>
    setSelectedIds((prev) =>
      allPageSelected ? prev.filter((id) => !pageIds.includes(id)) : Array.from(new Set([...prev, ...pageIds]))
    );

  const handleCreate = () => { setSelectedItem(null); setIsFormOpen(true); };
  const handleEdit = (item: PenyediaItem) => { setSelectedItem(item); setIsFormOpen(true); };
  const handleViewDetail = (item: PenyediaItem) => { setDetailItem(item); setIsDetailOpen(true); };
  const handleDeletePrompt = (item: PenyediaItem) => { setItemToDelete(item); setIsDeleteOpen(true); };

  const handleSaveForm = async (data: PenyediaFormPayload) => {
    if (selectedItem) {
      await updatePenyedia(selectedItem.id, data);
      toast.success("Data penyedia berhasil diperbarui!");
    } else {
      await createPenyedia(data);
      toast.success("Data penyedia baru berhasil ditambahkan!");
    }
    loadData();
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleteLoading(true);
    try {
      await deletePenyedia(itemToDelete.id);
      setSelectedIds((prev) => prev.filter((id) => id !== itemToDelete.id));
      toast.success("Data penyedia berhasil dihapus!");
      setIsDeleteOpen(false);
      setItemToDelete(null);
      loadData();
    } catch {
      toast.error("Gagal menghapus data penyedia");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDoExport = async () => {
    setExporting(true);
    try {
      const params: Record<string, string | undefined> = {
        no_dokumen: exportNoDokumen || undefined,
        no_revisi: exportNoRevisi || undefined,
        tanggal_berlaku: exportTanggalBerlaku || undefined,
        periode: exportPeriode || undefined,
      };
      if (selectedIds.length > 0) {
        params.ids = selectedIds.join(",");
      } else {
        if (search) params.search = search;
        if (ruangLingkupId) params.ruang_lingkup_id = ruangLingkupId;
        if (beritaAcara) params.berita_acara = beritaAcara;
      }

      const blob = await downloadPenyediaDocx(params);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FR-020_Daftar_Penyedia_${new Date().toISOString().slice(0, 10)}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Dokumen FR-020 (.docx) berhasil diunduh!");
      setIsExportOpen(false);
    } catch {
      toast.error("Gagal mengunduh dokumen FR-020");
    } finally {
      setExporting(false);
    }
  };

  return {
    items, stats, loading, search, setSearch, ruangLingkupId, setRuangLingkupId,
    beritaAcara, setBeritaAcara, page, setPage, meta, lookup,
    isFormOpen, setIsFormOpen, selectedItem, isDetailOpen, setIsDetailOpen, detailItem,
    isDeleteOpen, setIsDeleteOpen, itemToDelete, deleteLoading,
    selectedIds, setSelectedIds, allPageSelected, somePageSelected,
    isExportOpen, setIsExportOpen, exporting, exportNoDokumen, setExportNoDokumen,
    exportNoRevisi, setExportNoRevisi, exportTanggalBerlaku, setExportTanggalBerlaku,
    exportPeriode, setExportPeriode,
    handleResetFilter, toggleSelect, toggleSelectPage,
    handleCreate, handleEdit, handleViewDetail, handleDeletePrompt,
    handleSaveForm, handleConfirmDelete, handleDoExport,
    // Dipakai halaman untuk live-refresh setelah mini form NavBot menyimpan data.
    refreshData: loadData,
  };
}
