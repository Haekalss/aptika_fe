import { useState, useEffect } from "react";
import {
  getSmkiFr042List,
  getSmkiFr042Detail,
  getSmkiFr042Lookup,
  createSmkiFr042,
  updateSmkiFr042,
  deleteSmkiFr042,
  exportSmkiFr042Docx,
  SmkiFr042Rekomendasi,
  Fr042LookupPayload,
} from "@/services/api";
import {
  Fr042FormData,
  createInitialFr042FormData,
  buildFr042Payload,
  extractFr042ErrorMessage,
  downloadFr042Blob,
} from "./fr042Utils";

export function useFr042(initialPage = 1) {
  const [items, setItems] = useState<SmkiFr042Rekomendasi[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [lookupData, setLookupData] = useState<Fr042LookupPayload>({
    applications: [],
    opds: [],
    pegawais: [],
    default_items: [],
    suggested_no_dokumen: "FR-042-0001",
  });
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedForm, setSelectedForm] = useState<SmkiFr042Rekomendasi | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [formData, setFormData] = useState<Fr042FormData>(() => createInitialFr042FormData());

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const applyList = (res: { success?: boolean; data?: SmkiFr042Rekomendasi[]; meta?: { current_page: number; last_page: number; total: number } }) => {
    if (!res.success) return;
    setItems(res.data || []);
    if (res.meta) {
      setCurrentPage(res.meta.current_page);
      setTotalPages(res.meta.last_page);
      setTotalItems(res.meta.total);
    }
  };

  const loadData = async (page = 1) => {
    setIsLoading(true);
    try {
      applyList(await getSmkiFr042List({ page, per_page: 10, search: search || undefined, status: filterStatus || undefined }));
    } catch {
      setToastMessage({ type: "error", text: "Gagal memuat daftar FR-042." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getSmkiFr042Lookup()
      .then((res) => { if (active && res.success && res.data) setLookupData(res.data); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => { if (active) setIsLoading(true); });
    getSmkiFr042List({ page: currentPage, per_page: 10, search: search || undefined, status: filterStatus || undefined })
      .then((res) => { if (active) applyList(res); })
      .catch(() => { if (active) setToastMessage({ type: "error", text: "Gagal memuat daftar FR-042." }); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filterStatus]);

  const resetFilter = () => { setSearch(""); setFilterStatus(""); setCurrentPage(1); loadData(1); };

  const openCreate = () => {
    setIsEditMode(false);
    setFormData(createInitialFr042FormData(JSON.parse(JSON.stringify(lookupData.default_items || [])), true));
    setSelectedForm(null);
    setIsFormOpen(true);
  };

  const openEdit = async (item: SmkiFr042Rekomendasi) => {
    setIsEditMode(true);
    setSelectedForm(item);
    try {
      const res = await getSmkiFr042Detail(item.id);
      const d: SmkiFr042Rekomendasi = res.data;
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
        items: JSON.parse(JSON.stringify(d.items?.length ? d.items : lookupData.default_items)),
      });
      setIsFormOpen(true);
    } catch {
      setToastMessage({ type: "error", text: "Gagal memuat detail FR-042." });
    }
  };

  const openDetail = async (item: SmkiFr042Rekomendasi) => {
    try {
      const res = await getSmkiFr042Detail(item.id);
      setSelectedForm(res.data);
      setIsDetailOpen(true);
    } catch {
      setToastMessage({ type: "error", text: "Gagal memuat detail FR-042." });
    }
  };

  const openPrintModal = async (item: SmkiFr042Rekomendasi) => {
    try {
      const res = await getSmkiFr042Detail(item.id);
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
    setIsSubmitting(true);
    try {
      const payload = buildFr042Payload(formData);
      if (isEditMode && selectedForm) {
        await updateSmkiFr042(selectedForm.id, payload);
        setToastMessage({ type: "success", text: "FR-042 berhasil diperbarui." });
      } else {
        await createSmkiFr042(payload);
        setToastMessage({ type: "success", text: "FR-042 berhasil disimpan." });
      }
      setIsFormOpen(false);
      loadData(currentPage);
    } catch (err) {
      setToastMessage({ type: "error", text: extractFr042ErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteConfirm = async () => {
    if (!selectedForm) return;
    setIsSubmitting(true);
    try {
      await deleteSmkiFr042(selectedForm.id);
      setToastMessage({ type: "success", text: "FR-042 berhasil dihapus." });
      setIsDeleteOpen(false);
      setIsDetailOpen(false);
      loadData(currentPage);
    } catch {
      setToastMessage({ type: "error", text: "Gagal menghapus FR-042." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadDocx = async (id: number, noDokumen: string) => {
    setIsExporting(id);
    try {
      downloadFr042Blob(await exportSmkiFr042Docx(id), noDokumen);
      setToastMessage({ type: "success", text: `Dokumen FR-042 #${noDokumen} berhasil diunduh.` });
    } catch {
      setToastMessage({ type: "error", text: "Gagal mengunduh DOCX FR-042." });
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
    formData, setFormData, loadData, resetFilter, openCreate, openEdit,
    openDetail, openPrintModal, submitForm, deleteConfirm, downloadDocx,
    triggerPrint: () => window.print(),
  };
}
