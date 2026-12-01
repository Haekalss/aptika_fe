import { useState, useEffect } from "react";
import {
  getSmkiDaftarKriptografiList,
  getSmkiDaftarKriptografiDetail,
  getSmkiDaftarKriptografiLookup,
  createSmkiDaftarKriptografi,
  updateSmkiDaftarKriptografi,
  deleteSmkiDaftarKriptografi,
  exportSmkiDaftarKriptografiExcel,
  SmkiDaftarKriptografi,
  DaftarKriptografiLookupPayload,
} from "@/services/api";
import {
  DaftarKriptografiFormData,
  DEFAULT_KRIPTOGRAFI_ITEMS,
  createInitialDaftarKriptografiFormData,
  buildDaftarKriptografiPayload,
  extractDaftarKriptografiErrorMessage,
  downloadDaftarKriptografiBlob,
} from "./daftarKriptografiUtils";

export function useDaftarKriptografi(initialPage = 1) {
  const [items, setItems] = useState<SmkiDaftarKriptografi[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [lookupData, setLookupData] = useState<DaftarKriptografiLookupPayload>({
    pegawais: [],
    suggested_no_dokumen: "DKR-0001",
    status_options: ["Aktif", "Draft", "Arsip"],
    algoritma_options: ["Simetris", "Asimetris", "Hashing", "Hybrid"],
    default_items: DEFAULT_KRIPTOGRAFI_ITEMS,
  });
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedForm, setSelectedForm] = useState<SmkiDaftarKriptografi | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState<number | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const [formData, setFormData] = useState<DaftarKriptografiFormData>(() =>
    createInitialDaftarKriptografiFormData(JSON.parse(JSON.stringify(DEFAULT_KRIPTOGRAFI_ITEMS)))
  );

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const applyListResponse = (res: {
    success?: boolean;
    data?: SmkiDaftarKriptografi[];
    meta?: { current_page: number; last_page: number; total: number };
  }) => {
    if (!res.success) return;
    setItems(res.data || []);
    if (res.meta) {
      setCurrentPage(res.meta.current_page);
      setTotalPages(res.meta.last_page);
      setTotalItems(res.meta.total);
    }
  };

  const loadLookup = async () => {
    try {
      const res = await getSmkiDaftarKriptografiLookup();
      if (res.success && res.data) setLookupData(res.data);
    } catch (err) {
      console.error("Gagal memuat lookup daftar kriptografi:", err);
    }
  };

  const loadData = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await getSmkiDaftarKriptografiList({
        page,
        per_page: 10,
        search: search || undefined,
        status: filterStatus || undefined,
      });
      applyListResponse(res);
    } catch (err) {
      console.error("Gagal memuat daftar kriptografi:", err);
      setToastMessage({ type: "error", text: "Gagal memuat daftar kriptografi." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getSmkiDaftarKriptografiLookup()
      .then((res) => {
        if (active && res.success && res.data) setLookupData(res.data);
      })
      .catch((err) => console.error("Gagal memuat lookup daftar kriptografi:", err));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) setIsLoading(true);
    });
    getSmkiDaftarKriptografiList({
      page: currentPage,
      per_page: 10,
      search: search || undefined,
      status: filterStatus || undefined,
    })
      .then((res) => {
        if (active) applyListResponse(res);
      })
      .catch((err) => {
        console.error("Gagal memuat daftar kriptografi:", err);
        if (active) setToastMessage({ type: "error", text: "Gagal memuat daftar kriptografi." });
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filterStatus]);

  const resetFilter = () => {
    setSearch("");
    setFilterStatus("");
    setCurrentPage(1);
    loadData(1);
  };

  const openCreate = () => {
    setIsEditMode(false);
    const tpl = lookupData.default_items?.length > 0 ? lookupData.default_items : DEFAULT_KRIPTOGRAFI_ITEMS;
    setFormData(createInitialDaftarKriptografiFormData(JSON.parse(JSON.stringify(tpl)), true));
    setSelectedForm(null);
    setIsFormOpen(true);
  };

  const openEdit = async (item: SmkiDaftarKriptografi) => {
    setIsEditMode(true);
    setSelectedForm(item);
    try {
      const res = await getSmkiDaftarKriptografiDetail(item.id);
      const d: SmkiDaftarKriptografi = res.data;
      setFormData({
        no_dokumen: d.no_dokumen || "",
        kategori_dokumen: d.kategori_dokumen || "Internal",
        versi: d.versi || "1.0",
        tanggal_berlaku_efektif: d.tanggal_berlaku_efektif ? d.tanggal_berlaku_efektif.substring(0, 10) : "",
        terakhir_update: d.terakhir_update ? d.terakhir_update.substring(0, 10) : "",
        disusun_oleh: d.disusun_oleh || "Tim SMKI",
        diperiksa_oleh: d.diperiksa_oleh || "Sekretaris SMKI",
        status: d.status || "Aktif",
        items: JSON.parse(JSON.stringify(d.items?.length ? d.items : DEFAULT_KRIPTOGRAFI_ITEMS)),
      });
      setIsFormOpen(true);
    } catch (err) {
      console.error("Gagal mengambil detail:", err);
      setToastMessage({ type: "error", text: "Gagal memuat detail Daftar Kriptografi." });
    }
  };

  const openDetail = async (item: SmkiDaftarKriptografi) => {
    try {
      const res = await getSmkiDaftarKriptografiDetail(item.id);
      setSelectedForm(res.data);
      setIsDetailOpen(true);
    } catch {
      setToastMessage({ type: "error", text: "Gagal mengambil detail Daftar Kriptografi." });
    }
  };

  const openPrintModal = async (item: SmkiDaftarKriptografi) => {
    try {
      const res = await getSmkiDaftarKriptografiDetail(item.id);
      setSelectedForm(res.data);
    } catch {
      setSelectedForm(item);
    }
    setIsPrintModalOpen(true);
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.items.length || formData.items.some((it) => !it.enkripsi.trim() || !it.tempat_diterapkan.trim())) {
      setToastMessage({ type: "error", text: "Kolom Enkripsi dan Tempat Diterapkan wajib diisi pada setiap baris." });
      return;
    }
    const payload = buildDaftarKriptografiPayload(formData);
    setIsSubmitting(true);
    try {
      if (isEditMode && selectedForm) {
        await updateSmkiDaftarKriptografi(selectedForm.id, payload);
        setToastMessage({ type: "success", text: "Daftar Kriptografi berhasil diperbarui." });
      } else {
        await createSmkiDaftarKriptografi(payload);
        setToastMessage({ type: "success", text: "Daftar Kriptografi berhasil disimpan." });
      }
      setIsFormOpen(false);
      loadData(currentPage);
      loadLookup();
    } catch (err) {
      setToastMessage({ type: "error", text: extractDaftarKriptografiErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteConfirm = async () => {
    if (!selectedForm) return;
    setIsSubmitting(true);
    try {
      await deleteSmkiDaftarKriptografi(selectedForm.id);
      setToastMessage({ type: "success", text: "Daftar Kriptografi berhasil dihapus." });
      setIsDeleteOpen(false);
      setIsDetailOpen(false);
      loadData(currentPage);
      loadLookup();
    } catch {
      setToastMessage({ type: "error", text: "Gagal menghapus Daftar Kriptografi." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadExcel = async (id: number, noDokumen: string) => {
    setIsExporting(id);
    try {
      const blob = await exportSmkiDaftarKriptografiExcel(id);
      downloadDaftarKriptografiBlob(blob, noDokumen);
      setToastMessage({ type: "success", text: `Excel #${noDokumen} berhasil diunduh.` });
    } catch {
      setToastMessage({ type: "error", text: "Gagal mengunduh file Excel (.xlsx)." });
    } finally {
      setIsExporting(null);
    }
  };

  return {
    items, isLoading, search, setSearch, filterStatus, setFilterStatus,
    currentPage, setCurrentPage, totalPages, totalItems, lookupData,
    toastMessage, setToastMessage, selectedForm, setSelectedForm,
    isEditMode, isSubmitting, isExporting,
    isFormOpen, setIsFormOpen, isDetailOpen, setIsDetailOpen,
    isDeleteOpen, setIsDeleteOpen, isPrintModalOpen, setIsPrintModalOpen,
    formData, setFormData,
    loadData, resetFilter, openCreate, openEdit, openDetail, openPrintModal,
    submitForm, deleteConfirm, downloadExcel, triggerPrint: () => window.print(),
  };
}
