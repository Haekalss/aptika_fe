import { useState, useEffect } from "react";
import {
  getSmkiFormulirHardeningList,
  getSmkiFormulirHardeningDetail,
  getSmkiFormulirHardeningLookup,
  createSmkiFormulirHardening,
  updateSmkiFormulirHardening,
  deleteSmkiFormulirHardening,
  exportSmkiFormulirHardeningDocx,
  SmkiFormulirHardening,
  HardeningChecklistItem,
  HardeningStats,
} from "@/services/api";
import { HardeningFormData } from "@/components/smki/hardening/HardeningFormModal";
import {
  DEFAULT_CHECKLIST_TEMPLATE,
  createInitialHardeningFormData,
  buildHardeningPayload,
  extractHardeningErrorMessage,
  downloadHardeningBlob,
} from "./formulirHardeningUtils";

export function useFormulirHardening(initialPage = 1) {
  const [items, setItems] = useState<SmkiFormulirHardening[]>([]);
  const [stats, setStats] = useState<HardeningStats>({
    total_formulir: 0,
    total_selesai: 0,
    total_proses: 0,
    total_menunggu: 0,
    total_draft: 0,
    avg_compliance: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterJenis, setFilterJenis] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [lookupAssets, setLookupAssets] = useState<any[]>([]);
  const [defaultChecklists, setDefaultChecklists] = useState<HardeningChecklistItem[]>([]);
  const [suggestedNoDokumen, setSuggestedNoDokumen] = useState("");
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedForm, setSelectedForm] = useState<SmkiFormulirHardening | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState<number | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const [formData, setFormData] = useState<HardeningFormData>(() =>
    createInitialHardeningFormData()
  );

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const loadLookup = async () => {
    try {
      const res = await getSmkiFormulirHardeningLookup();
      if (!res.success) return;
      setLookupAssets(res.data.assets || []);
      setDefaultChecklists(res.data.default_checklists || []);
      setSuggestedNoDokumen(res.data.suggested_no_dokumen || "");
    } catch (err) {
      console.error("Gagal memuat lookup hardening:", err);
    }
  };

  const loadData = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await getSmkiFormulirHardeningList({
        page,
        per_page: 10,
        search: search || undefined,
        jenis_aset: filterJenis || undefined,
        status: filterStatus || undefined,
      });
      if (res.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) {
          setCurrentPage(res.meta.current_page);
          setTotalPages(res.meta.last_page);
          setTotalItems(res.meta.total);
        }
      }
    } catch (err) {
      console.error("Gagal mengambil daftar formulir hardening:", err);
      setToastMessage({ type: "error", text: "Gagal memuat daftar formulir hardening." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLookup();
  }, []);

  useEffect(() => {
    loadData(currentPage);
  }, [currentPage, filterJenis, filterStatus]);

  const resetFilter = () => {
    setSearch("");
    setFilterJenis("");
    setFilterStatus("");
    setCurrentPage(1);
    loadData(1);
  };

  const openCreate = () => {
    setIsEditMode(false);
    const template = defaultChecklists.length > 0 ? defaultChecklists : DEFAULT_CHECKLIST_TEMPLATE;
    setFormData(createInitialHardeningFormData(JSON.parse(JSON.stringify(template))));
    setSelectedForm(null);
    setIsFormOpen(true);
  };

  const openEdit = async (item: SmkiFormulirHardening) => {
    setIsEditMode(true);
    setSelectedForm(item);
    try {
      const res = await getSmkiFormulirHardeningDetail(item.id);
      const d = res.data;
      const checklists = d.checklists?.length ? d.checklists : defaultChecklists;
      setFormData({
        no_dokumen: d.no_dokumen,
        no_revisi: d.no_revisi || "0.0",
        tanggal_terbit: d.tanggal_terbit ? d.tanggal_terbit.substring(0, 10) : new Date().toISOString().split("T")[0],
        aset_id: d.aset_id || null,
        nomor_aset: d.nomor_aset || "",
        jenis_aset: d.jenis_aset || "Laptop/PC",
        merek_tipe: d.merek_tipe || "",
        lokasi: d.lokasi || "Bandung",
        tanggal_check: d.tanggal_check ? d.tanggal_check.substring(0, 10) : "",
        status: d.status || "Dalam Proses",
        kota: d.kota || "Bandung",
        tanggal_pengesahan: d.tanggal_pengesahan ? d.tanggal_pengesahan.substring(0, 10) : "",
        nama_auditor: d.nama_auditor || "",
        checklists: JSON.parse(JSON.stringify(checklists)),
        is_auto_filled: !!d.aset_id,
      });
      setIsFormOpen(true);
    } catch (err) {
      console.error("Gagal mengambil detail formulir:", err);
      setToastMessage({ type: "error", text: "Gagal mengambil data detail untuk diedit." });
    }
  };

  const openDetail = async (item: SmkiFormulirHardening) => {
    try {
      const res = await getSmkiFormulirHardeningDetail(item.id);
      setSelectedForm(res.data);
      setIsDetailOpen(true);
    } catch (err) {
      console.error("Gagal mengambil detail formulir:", err);
      setToastMessage({ type: "error", text: "Gagal mengambil detail formulir." });
    }
  };

  const openPrintModal = async (item: SmkiFormulirHardening) => {
    try {
      const res = await getSmkiFormulirHardeningDetail(item.id);
      setSelectedForm(res.data);
      setIsPrintModalOpen(true);
    } catch (err) {
      console.error("Gagal mengambil detail untuk cetak:", err);
      setSelectedForm(item);
      setIsPrintModalOpen(true);
    }
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nomor_aset.trim()) {
      setToastMessage({ type: "error", text: "Nomor Aset wajib diisi." });
      return;
    }
    const apiPayload = buildHardeningPayload(formData);
    setIsSubmitting(true);
    try {
      if (isEditMode && selectedForm) {
        await updateSmkiFormulirHardening(selectedForm.id, apiPayload);
        setToastMessage({ type: "success", text: "Formulir Hardening berhasil diperbarui." });
      } else {
        await createSmkiFormulirHardening(apiPayload);
        setToastMessage({ type: "success", text: "Formulir Hardening baru berhasil disimpan." });
      }
      setIsFormOpen(false);
      loadData(currentPage);
      loadLookup();
    } catch (err: any) {
      setToastMessage({ type: "error", text: extractHardeningErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteConfirm = async () => {
    if (!selectedForm) return;
    setIsSubmitting(true);
    try {
      await deleteSmkiFormulirHardening(selectedForm.id);
      setToastMessage({ type: "success", text: "Formulir Hardening berhasil dihapus." });
      setIsDeleteOpen(false);
      setIsDetailOpen(false);
      loadData(currentPage);
      loadLookup();
    } catch (err) {
      console.error("Gagal menghapus formulir:", err);
      setToastMessage({ type: "error", text: "Gagal menghapus formulir." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadDocx = async (id: number, noDokumen: string) => {
    setIsExporting(id);
    try {
      const blob = await exportSmkiFormulirHardeningDocx(id);
      downloadHardeningBlob(blob, noDokumen);
      setToastMessage({ type: "success", text: `Dokumen resmi FR-047 #${noDokumen} berhasil diunduh.` });
    } catch (err) {
      console.error("Gagal mengunduh dokumen FR-047:", err);
      setToastMessage({ type: "error", text: "Gagal mengunduh template dokumen resmi FR-047." });
    } finally {
      setIsExporting(null);
    }
  };

  const triggerPrint = () => window.print();

  return {
    items, stats, isLoading, search, setSearch, filterJenis, setFilterJenis,
    filterStatus, setFilterStatus, currentPage, setCurrentPage, totalPages,
    totalItems, lookupAssets, defaultChecklists, suggestedNoDokumen,
    toastMessage, setToastMessage, selectedForm, setSelectedForm,
    isEditMode, isSubmitting, isExporting, isFormOpen, setIsFormOpen,
    isDetailOpen, setIsDetailOpen, isDeleteOpen, setIsDeleteOpen,
    isPrintModalOpen, setIsPrintModalOpen, formData, setFormData,
    loadData, resetFilter, openCreate, openEdit, openDetail, openPrintModal,
    submitForm, deleteConfirm, downloadDocx, triggerPrint,
  };
}
