import { useState, useEffect } from "react";
import {
  getSmkiKerentananWebList,
  getSmkiKerentananWebDetail,
  getSmkiKerentananWebLookup,
  createSmkiKerentananWeb,
  updateSmkiKerentananWeb,
  deleteSmkiKerentananWeb,
  exportSmkiKerentananWebDocx,
  SmkiKerentananWeb,
  KerentananWebChecklistItem,
  KerentananWebStats,
  KerentananWebLookupPayload,
} from "@/services/api";
import { DEFAULT_KERENTANAN_WEB_ITEMS } from "./kerentananWebConstants";
import {
  KerentananWebFormData,
  createInitialKerentananWebFormData,
  buildKerentananWebPayload,
  extractKerentananWebErrorMessage,
  downloadKerentananWebBlob,
} from "./kerentananWebUtils";

export function useKerentananWeb(initialPage = 1) {
  const [items, setItems] = useState<SmkiKerentananWeb[]>([]);
  const [stats, setStats] = useState<KerentananWebStats>({
    total_formulir: 0,
    total_selesai: 0,
    total_proses: 0,
    total_menunggu: 0,
    total_draft: 0,
    avg_compliance: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [lookupData, setLookupData] = useState<KerentananWebLookupPayload>({
    applications: [],
    opds: [],
    pegawais: [],
    default_items: DEFAULT_KERENTANAN_WEB_ITEMS,
    suggested_no_dokumen: "PKW-0001",
  });
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedForm, setSelectedForm] = useState<SmkiKerentananWeb | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState<number | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const [formData, setFormData] = useState<KerentananWebFormData>(() =>
    createInitialKerentananWebFormData(JSON.parse(JSON.stringify(DEFAULT_KERENTANAN_WEB_ITEMS)))
  );

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const applyListResponse = (res: {
    success?: boolean;
    data?: SmkiKerentananWeb[];
    stats?: KerentananWebStats;
    meta?: { current_page: number; last_page: number; total: number };
  }) => {
    if (!res.success) return;
    setItems(res.data || []);
    if (res.stats) setStats(res.stats);
    if (res.meta) {
      setCurrentPage(res.meta.current_page);
      setTotalPages(res.meta.last_page);
      setTotalItems(res.meta.total);
    }
  };

  const loadLookup = async () => {
    try {
      const res = await getSmkiKerentananWebLookup();
      if (res.success && res.data) {
        setLookupData(res.data);
      }
    } catch (err) {
      console.error("Gagal memuat lookup kerentanan web:", err);
    }
  };

  const loadData = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await getSmkiKerentananWebList({
        page,
        per_page: 10,
        search: search || undefined,
        status: filterStatus || undefined,
      });
      applyListResponse(res);
    } catch (err) {
      console.error("Gagal mengambil daftar checklist kerentanan web:", err);
      setToastMessage({ type: "error", text: "Gagal memuat daftar checklist kerentanan web." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getSmkiKerentananWebLookup()
      .then((res) => {
        if (active && res.success && res.data) setLookupData(res.data);
      })
      .catch((err) => console.error("Gagal memuat lookup kerentanan web:", err));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) setIsLoading(true);
    });
    getSmkiKerentananWebList({
      page: currentPage,
      per_page: 10,
      search: search || undefined,
      status: filterStatus || undefined,
    })
      .then((res) => {
        if (active) applyListResponse(res);
      })
      .catch((err) => {
        console.error("Gagal mengambil daftar checklist kerentanan web:", err);
        if (active) {
          setToastMessage({ type: "error", text: "Gagal memuat daftar checklist kerentanan web." });
        }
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
    const tpl: KerentananWebChecklistItem[] =
      lookupData.default_items?.length > 0 ? lookupData.default_items : DEFAULT_KERENTANAN_WEB_ITEMS;
    setFormData(createInitialKerentananWebFormData(JSON.parse(JSON.stringify(tpl)), true));
    setSelectedForm(null);
    setIsFormOpen(true);
  };

  const openEdit = async (item: SmkiKerentananWeb) => {
    setIsEditMode(true);
    setSelectedForm(item);
    try {
      const res = await getSmkiKerentananWebDetail(item.id);
      const d: SmkiKerentananWeb = res.data;
      const itemsList = d.items?.length ? d.items : lookupData.default_items;
      setFormData({
        no_dokumen: d.no_dokumen || "",
        no_revisi: d.no_revisi || "0.0",
        tanggal_terbit: d.tanggal_terbit ? d.tanggal_terbit.substring(0, 10) : "",
        aplikasi_id: d.aplikasi_id || null,
        nama_instansi: d.nama_instansi || "",
        nama_aplikasi: d.nama_aplikasi || "",
        pic: d.pic || "",
        jabatan: d.jabatan || "",
        tanggal_penilaian: d.tanggal_penilaian ? d.tanggal_penilaian.substring(0, 10) : "",
        status: d.status || "Dalam Proses",
        kota: d.kota || "Bandung",
        tanggal_pengesahan: d.tanggal_pengesahan ? d.tanggal_pengesahan.substring(0, 10) : "",
        nama_penilai: d.nama_penilai || "",
        nip_penilai: d.nip_penilai || "",
        jabatan_penilai: d.jabatan_penilai || "",
        items: JSON.parse(JSON.stringify(itemsList)),
      });
      setIsFormOpen(true);
    } catch (err) {
      console.error("Gagal mengambil detail penilaian:", err);
      setToastMessage({ type: "error", text: "Gagal memuat detail untuk diedit." });
    }
  };

  const openDetail = async (item: SmkiKerentananWeb) => {
    try {
      const res = await getSmkiKerentananWebDetail(item.id);
      setSelectedForm(res.data);
      setIsDetailOpen(true);
    } catch (err) {
      console.error("Gagal mengambil detail penilaian:", err);
      setToastMessage({ type: "error", text: "Gagal mengambil detail penilaian." });
    }
  };

  const openPrintModal = async (item: SmkiKerentananWeb) => {
    try {
      const res = await getSmkiKerentananWebDetail(item.id);
      setSelectedForm(res.data);
    } catch {
      setSelectedForm(item);
    }
    setIsPrintModalOpen(true);
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama_aplikasi.trim()) {
      setToastMessage({ type: "error", text: "Nama Aplikasi wajib diisi." });
      return;
    }
    const payload = buildKerentananWebPayload(formData);
    setIsSubmitting(true);
    try {
      if (isEditMode && selectedForm) {
        await updateSmkiKerentananWeb(selectedForm.id, payload);
        setToastMessage({ type: "success", text: "Checklist Kerentanan Web berhasil diperbarui." });
      } else {
        await createSmkiKerentananWeb(payload);
        setToastMessage({ type: "success", text: "Checklist Kerentanan Web baru berhasil disimpan." });
      }
      setIsFormOpen(false);
      loadData(currentPage);
      loadLookup();
    } catch (err) {
      setToastMessage({ type: "error", text: extractKerentananWebErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteConfirm = async () => {
    if (!selectedForm) return;
    setIsSubmitting(true);
    try {
      await deleteSmkiKerentananWeb(selectedForm.id);
      setToastMessage({ type: "success", text: "Checklist Kerentanan Web berhasil dihapus." });
      setIsDeleteOpen(false);
      setIsDetailOpen(false);
      loadData(currentPage);
      loadLookup();
    } catch (err) {
      console.error("Gagal menghapus data:", err);
      setToastMessage({ type: "error", text: "Gagal menghapus data checklist." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadDocx = async (id: number, noDokumen: string) => {
    setIsExporting(id);
    try {
      const blob = await exportSmkiKerentananWebDocx(id);
      downloadKerentananWebBlob(blob, noDokumen);
      setToastMessage({ type: "success", text: `Dokumen Word #${noDokumen} berhasil diunduh.` });
    } catch (err) {
      console.error("Gagal mengunduh DOCX:", err);
      setToastMessage({ type: "error", text: "Gagal mengunduh dokumen Word (.docx)." });
    } finally {
      setIsExporting(null);
    }
  };

  const triggerPrint = () => window.print();

  return {
    items, stats, isLoading, search, setSearch, filterStatus, setFilterStatus,
    currentPage, setCurrentPage, totalPages, totalItems, lookupData,
    toastMessage, setToastMessage, selectedForm, setSelectedForm,
    isEditMode, isSubmitting, isExporting,
    isFormOpen, setIsFormOpen, isDetailOpen, setIsDetailOpen,
    isDeleteOpen, setIsDeleteOpen, isPrintModalOpen, setIsPrintModalOpen,
    formData, setFormData,
    loadData, resetFilter, openCreate, openEdit, openDetail, openPrintModal,
    submitForm, deleteConfirm, downloadDocx, triggerPrint,
  };
}
