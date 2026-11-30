import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  getRencanaAuditList, getRencanaAuditLookup, createRencanaAudit, updateRencanaAudit, deleteRencanaAudit,
  DetailAuditItem, RencanaAuditStats, RencanaAuditLookupData, RencanaAuditPayload,
} from "@/services/api";
import { exportRencanaAuditToPdf } from "@/utils/smkiRencanaAuditPdf";

export function useRencanaAuditPage() {
  const [items, setItems] = useState<DetailAuditItem[]>([]);
  const [stats, setStats] = useState<RencanaAuditStats>({
    total_terjadwal: 8, dalam_proses: 3, butuh_perhatian: 1, selesai: 0, total_aktif: 12,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 2, per_page: 10, total: 12 });

  const [lookups, setLookups] = useState<RencanaAuditLookupData>({
    auditors: [], bidang_auditee: [], lokasi_auditee: [], standard_clauses: [],
    default_meta: { no_dokumen: "F05-SMKI-APTIKA", no_revisi: "1.0", tanggal_berlaku: "20 Mei 2024" },
  });

  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [filterAuditorId, setFilterAuditorId] = useState<string>("ALL");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createKontrol, setCreateKontrol] = useState("");
  const [createBidangId, setCreateBidangId] = useState("");
  const [createLokasiText, setCreateLokasiText] = useState("");
  const [createTanggal, setCreateTanggal] = useState("2024-05-20");
  const [createAuditorId, setCreateAuditorId] = useState("");
  const [createCatatan, setCreateCatatan] = useState("");

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DetailAuditItem | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [isEditManualClause, setIsEditManualClause] = useState(false);
  const [editKontrol, setEditKontrol] = useState("");
  const [editBidangId, setEditBidangId] = useState("");
  const [editLokasiText, setEditLokasiText] = useState("");
  const [editTanggal, setEditTanggal] = useState("");
  const [editAuditorId, setEditAuditorId] = useState("");
  const [editStatus, setEditStatus] = useState<"SCHEDULED" | "IN PROGRESS" | "PENDING" | "COMPLETED">("SCHEDULED");

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<DetailAuditItem | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfLeadAuditor, setPdfLeadAuditor] = useState("Heri Susanto, M.Kom");
  const [pdfLeadAuditorNip, setPdfLeadAuditorNip] = useState("19820415 200801 1 005");
  const [pdfApprover] = useState("Mas Adi Komar, S.STP., M.Tr.A.P");
  const [pdfApproverNip] = useState("19800512 200012 1 001");

  const fetchLookups = async () => {
    try {
      const res = await getRencanaAuditLookup();
      if (res?.success) {
        setLookups(res.data);
        if (res.data.auditors?.length > 0) {
          setPdfLeadAuditor(res.data.auditors[0].nama_auditor);
          setPdfLeadAuditorNip(res.data.auditors[0].nip_auditor || "-");
        }
      }
    } catch (err) {
      console.error("Gagal mengambil data lookup:", err);
    }
  };

  const fetchAuditPlans = async () => {
    setLoading(true);
    try {
      const res = await getRencanaAuditList({
        search: search || undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        id_auditor: filterAuditorId !== "ALL" ? Number(filterAuditorId) : undefined,
        page,
        per_page: 10,
      });
      if (res?.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) setMeta(res.meta);
      }
    } catch (err) {
      console.error("Gagal memuat rencana audit:", err);
      toast.error("Gagal memuat data formulir rencana audit.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLookups(); }, []);
  useEffect(() => { fetchAuditPlans(); }, [page, search, statusFilter, filterAuditorId]);

  const handleOpenCreateModal = () => {
    setCreateKontrol("");
    const defaultBidang = lookups.bidang_auditee.find((b) => b.bidang_auditee.includes("Penyelenggaraan")) || lookups.bidang_auditee[0];
    setCreateBidangId(defaultBidang ? String(defaultBidang.id_bidang_auditee) : "");
    setCreateLokasiText("Gedung A, Lantai 3, Ruang Rapat");
    setCreateTanggal("2024-05-20");
    setCreateAuditorId("");
    setCreateCatatan("");
    setIsCreateModalOpen(true);
  };

  const handleSaveCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createKontrol.trim()) return void toast.error("Persyaratan / Kontrol / Prosedur SMKI wajib diisi!");
    if (!createBidangId) return void toast.error("Bidang Auditee wajib dipilih!");
    if (!createLokasiText.trim()) return void toast.error("Lokasi Auditee wajib diisi!");
    if (!createTanggal) return void toast.error("Tanggal audit wajib ditentukan!");
    if (!createAuditorId) return void toast.error("Auditor wajib dipilih!");

    setCreateSubmitting(true);
    try {
      const payload: RencanaAuditPayload = {
        kontrol_SMKI: createKontrol.trim(),
        tanggal_audit: createTanggal,
        id_auditor: Number(createAuditorId),
        id_bidang_auditee: Number(createBidangId),
        lokasi_auditee: createLokasiText.trim(),
        status: "SCHEDULED",
        catatan: createCatatan.trim() || undefined,
      };
      const res = await createRencanaAudit(payload);
      if (res?.success) {
        toast.success("Rencana Audit berhasil disimpan!");
        setIsCreateModalOpen(false);
        fetchAuditPlans();
        fetchLookups();
      } else {
        toast.error(res?.message || "Gagal menyimpan data.");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Terjadi kesalahan saat menyimpan rencana audit.");
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleOpenEditModal = (item: DetailAuditItem) => {
    setEditingItem(item);
    setEditKontrol(item.kontrol_SMKI || "");
    setEditBidangId(item.auditee?.id_bidang_auditee ? String(item.auditee.id_bidang_auditee) : "");
    setEditLokasiText(item.lokasi_nama || "Ruang Server Gedung B Diskominfo");
    setEditTanggal(item.tanggal_audit ? item.tanggal_audit.substring(0, 10) : "2026-10-25");
    setEditAuditorId(item.id_auditor ? String(item.id_auditor) : "");
    setEditStatus(item.status || "SCHEDULED");
    setIsEditManualClause(false);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    if (!editKontrol.trim()) return void toast.error("Persyaratan / Kontrol / Prosedur SMKI wajib diisi!");
    if (!editTanggal) return void toast.error("Tanggal audit wajib ditentukan!");

    setEditSubmitting(true);
    try {
      const res = await updateRencanaAudit(editingItem.id_detail_audit, {
        kontrol_SMKI: editKontrol.trim(),
        tanggal_audit: editTanggal,
        id_auditor: editAuditorId ? Number(editAuditorId) : undefined,
        id_bidang_auditee: editBidangId ? Number(editBidangId) : undefined,
        lokasi_auditee: editLokasiText.trim(),
        status: editStatus,
      });
      if (res?.success) {
        toast.success("Perubahan rencana audit berhasil disimpan!");
        setIsEditModalOpen(false);
        setEditingItem(null);
        fetchAuditPlans();
      } else {
        toast.error(res?.message || "Gagal memperbarui rencana audit.");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal memperbarui data.");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleteSubmitting(true);
    try {
      const res = await deleteRencanaAudit(itemToDelete.id_detail_audit);
      if (res?.success) {
        toast.success("Data berhasil dihapus.");
        setIsDeleteModalOpen(false);
        setItemToDelete(null);
        fetchAuditPlans();
      } else {
        toast.error(res?.message || "Gagal menghapus data.");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Terjadi kesalahan saat menghapus data.");
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const handleExportPdf = async () => {
    if (items.length === 0) return void toast.error("Tidak ada data rencana audit untuk diekspor!");
    setIsExportingPdf(true);
    try {
      const { fetchTteImageDataUrl } = await import("@/services/tteService");
      const tteImageDataUrl = await fetchTteImageDataUrl(pdfLeadAuditorNip, pdfLeadAuditor);
      await exportRencanaAuditToPdf({
        items, metadata: lookups.default_meta,
        leadAuditorName: pdfLeadAuditor, leadAuditorNip: pdfLeadAuditorNip,
        approvedByName: pdfApprover, approvedByNip: pdfApproverNip,
        tanggalDokumen: new Date().toISOString(), tteImageDataUrl,
      });
      toast.success("Dokumen PDF Formulir Rencana Audit berhasil diunduh!");
      setIsExportModalOpen(false);
    } catch {
      toast.error("Gagal menghasilkan dokumen PDF.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  return {
    items, stats, loading, search, setSearch, statusFilter, setStatusFilter,
    page, setPage, meta, lookups, isFilterDropdownOpen, setIsFilterDropdownOpen,
    filterAuditorId, setFilterAuditorId,
    isCreateModalOpen, setIsCreateModalOpen, createSubmitting,
    createKontrol, setCreateKontrol, createBidangId, setCreateBidangId,
    createLokasiText, setCreateLokasiText, createTanggal, setCreateTanggal,
    createAuditorId, setCreateAuditorId, createCatatan, setCreateCatatan,
    isEditModalOpen, setIsEditModalOpen, editingItem, editSubmitting,
    isEditManualClause, setIsEditManualClause,
    editKontrol, setEditKontrol, editBidangId, setEditBidangId,
    editLokasiText, setEditLokasiText, editTanggal, setEditTanggal,
    editAuditorId, setEditAuditorId, editStatus, setEditStatus,
    isDeleteModalOpen, setIsDeleteModalOpen, itemToDelete, setItemToDelete, deleteSubmitting,
    isExportModalOpen, setIsExportModalOpen, isExportingPdf, pdfLeadAuditor, pdfLeadAuditorNip,
    handleOpenCreateModal, handleSaveCreate, handleOpenEditModal, handleSaveEdit,
    handleConfirmDelete, handleExportPdf,
  };
}
