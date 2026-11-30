import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  getBeritaAcaraList,
  getBeritaAcaraLookup,
  getBeritaAcaraDetail,
  createBeritaAcara,
  updateBeritaAcara,
  deleteBeritaAcara,
  downloadBeritaAcaraDocx,
  BeritaAcaraItem,
  BeritaAcaraStats,
  BeritaAcaraLookupData,
} from "@/services/api";
import {
  formatTanggalIndo,
  formatTanggalKalimat,
  formatShortDate,
} from "./beritaAcaraDateUtils";
import {
  buildBeritaAcaraPayload,
  normalizeEditBaValues,
  resolveExportDefaults,
  triggerBaDocxDownload,
  validateBeritaAcaraForm,
} from "./beritaAcaraHelpers";
import { useBeritaAcaraMedia } from "./useBeritaAcaraMedia";

export { formatTanggalIndo, formatTanggalKalimat, formatShortDate };

const getErrMsg = (err: any, fallback: string) => err?.response?.data?.message || fallback;
const optStr = (v: string) => (v ? v : undefined);

export function useBeritaAcara() {
  const [items, setItems] = useState<BeritaAcaraItem[]>([]);
  const [stats, setStats] = useState<BeritaAcaraStats>({
    total_data: 0,
    data_hari_ini: 0,
    data_dihapus: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [lookups, setLookups] = useState<BeritaAcaraLookupData>({
    users: [],
    recommended_doc_no: "BA-001/SMKI/2026",
    default_revisi: "1.0",
    default_berlaku: "15 September 2025",
  });

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formNomorDokumen, setFormNomorDokumen] = useState("");
  const [formTanggalPelaksanaan, setFormTanggalPelaksanaan] = useState("");
  const [formAlasan, setFormAlasan] = useState("");
  const [formPelaksanaId, setFormPelaksanaId] = useState<string>("");
  const [formPelaksanaCustom, setFormPelaksanaCustom] = useState("");
  const [formNipPelaksana, setFormNipPelaksana] = useState("");
  const [formDiketahuiId, setFormDiketahuiId] = useState<string>("");
  const [formDiketahuiCustom, setFormDiketahuiCustom] = useState("");
  const [formNipDiketahui, setFormNipDiketahui] = useState("");

  const media = useBeritaAcaraMedia();

  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewData, setPreviewData] = useState<BeritaAcaraItem | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportTargetBa, setExportTargetBa] = useState<BeritaAcaraItem | null>(null);
  const [exportDocNo, setExportDocNo] = useState("");
  const [exportRevisi, setExportRevisi] = useState("1.0");
  const [exportTanggalBerlaku, setExportTanggalBerlaku] = useState("15 September 2025");
  const [downloadingDocx, setDownloadingDocx] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<BeritaAcaraItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLookups = async () => {
    try {
      const res = await getBeritaAcaraLookup();
      if (res?.success) setLookups(res.data);
    } catch (err) {
      console.error("Gagal memuat lookup data:", err);
    }
  };

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await getBeritaAcaraList({ search: optStr(search), page, per_page: 10 });
      if (res?.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) setMeta(res.meta);
      }
    } catch (err) {
      console.error("Gagal memuat berita acara:", err);
      toast.error("Gagal memuat daftar berita acara.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLookups(); }, []);
  useEffect(() => { fetchList(); }, [page, search]);

  const handleOpenCreateModal = () => {
    setIsEditMode(false);
    setEditingId(null);
    setFormNomorDokumen(lookups.recommended_doc_no);
    setFormTanggalPelaksanaan("");
    setFormAlasan("");
    setFormPelaksanaId("");
    setFormPelaksanaCustom("");
    setFormNipPelaksana("");
    setFormDiketahuiId("");
    setFormDiketahuiCustom("");
    setFormNipDiketahui("");
    media.setMediaItems([]);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (item: BeritaAcaraItem) => {
    const v = normalizeEditBaValues(item);
    setIsEditMode(true);
    setEditingId(item.id_ba);
    setFormNomorDokumen(v.nomorDokumen);
    setFormTanggalPelaksanaan(v.tanggalPelaksanaan);
    setFormAlasan(v.alasan);
    setFormPelaksanaId(v.pelaksanaId);
    setFormPelaksanaCustom(v.pelaksanaCustom);
    setFormNipPelaksana(v.nipPelaksana);
    setFormDiketahuiId(v.diketahuiId);
    setFormDiketahuiCustom(v.diketahuiCustom);
    setFormNipDiketahui(v.nipDiketahui);
    media.setMediaItems(v.mediaItems);
    setIsFormModalOpen(true);
  };

  const handleSaveMainForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateBeritaAcaraForm({
      formTanggalPelaksanaan, formAlasan, formPelaksanaId, formPelaksanaCustom,
      formDiketahuiId, formDiketahuiCustom, mediaCount: media.mediaItems.length,
    });
    if (err) return toast.error(err);

    setSubmitting(true);
    try {
      const payload = buildBeritaAcaraPayload({
        formNomorDokumen, formTanggalPelaksanaan, formAlasan,
        formPelaksanaId, formPelaksanaCustom, formNipPelaksana,
        formDiketahuiId, formDiketahuiCustom, formNipDiketahui,
        mediaItems: media.mediaItems,
      });

      if (editingId) {
        await updateBeritaAcara(editingId, payload);
        toast.success("Berita Acara berhasil diperbarui!");
      } else {
        await createBeritaAcara(payload);
        toast.success("Berita Acara berhasil dibuat dan disimpan!");
      }

      setIsFormModalOpen(false);
      fetchList();
      fetchLookups();
    } catch (err: any) {
      toast.error(getErrMsg(err, "Terjadi kesalahan saat menyimpan data."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDetailPreview = async (item: BeritaAcaraItem) => {
    try {
      const res = await getBeritaAcaraDetail(item.id_ba);
      setPreviewData(res?.success ? res.data : item);
    } catch {
      setPreviewData(item);
    }
    setIsPreviewModalOpen(true);
  };

  const handleOpenExportModal = (item?: BeritaAcaraItem) => {
    const def = resolveExportDefaults(item, items, lookups);
    setExportTargetBa(def.target);
    setExportDocNo(def.docNo);
    setExportRevisi(def.revisi);
    setExportTanggalBerlaku(def.tanggalBerlaku);
    setIsExportModalOpen(true);
  };

  const handleExecuteExportDocx = async () => {
    if (!exportTargetBa && items.length === 0) {
      return toast.error("Belum ada data berita acara yang tersedia untuk diekspor.");
    }
    setDownloadingDocx(true);
    try {
      const blob = await downloadBeritaAcaraDocx({
        id: exportTargetBa?.id_ba,
        no_dokumen: optStr(exportDocNo),
        no_revisi: optStr(exportRevisi),
        tanggal_berlaku: optStr(exportTanggalBerlaku),
      });

      triggerBaDocxDownload(blob, exportDocNo);
      toast.success("Dokumen Berita Acara (.docx) berhasil diunduh!");
      setIsExportModalOpen(false);
    } catch (err) {
      console.error("Gagal mengunduh DOCX:", err);
      toast.error("Gagal menghasilkan dokumen Word (.docx).");
    } finally {
      setDownloadingDocx(false);
    }
  };

  const handleOpenDeleteModal = (item: BeritaAcaraItem) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const handleExecuteDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await deleteBeritaAcara(itemToDelete.id_ba);
      toast.success(`Berita acara ${itemToDelete.nomor_dokumen} berhasil dihapus.`);
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
      fetchList();
    } catch (err: any) {
      toast.error(getErrMsg(err, "Gagal menghapus berita acara."));
    } finally {
      setDeleting(false);
    }
  };

  return {
    items, stats, loading, search, setSearch, page, setPage, meta, lookups,
    isFormModalOpen, setIsFormModalOpen, isEditMode, submitting,
    formTanggalPelaksanaan, setFormTanggalPelaksanaan, formAlasan, setFormAlasan,
    formPelaksanaId, setFormPelaksanaId, formPelaksanaCustom, setFormPelaksanaCustom,
    formNipPelaksana, setFormNipPelaksana, formDiketahuiId, setFormDiketahuiId,
    formDiketahuiCustom, setFormDiketahuiCustom, formNipDiketahui, setFormNipDiketahui,
    ...media,
    isPreviewModalOpen, setIsPreviewModalOpen, previewData,
    isExportModalOpen, setIsExportModalOpen, exportDocNo, setExportDocNo,
    exportRevisi, setExportRevisi, exportTanggalBerlaku, setExportTanggalBerlaku,
    downloadingDocx, isDeleteModalOpen, setIsDeleteModalOpen, itemToDelete, deleting,
    handleOpenCreateModal, handleOpenEditModal, handleSaveMainForm,
    handleOpenDetailPreview, handleOpenExportModal, handleExecuteExportDocx,
    handleOpenDeleteModal, handleExecuteDelete,
  };
}
