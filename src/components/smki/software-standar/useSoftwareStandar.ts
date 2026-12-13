import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  getSmkiSoftwareStandarList,
  getSmkiSoftwareStandarLookup,
  createSmkiSoftwareStandar,
  updateSmkiSoftwareStandar,
  deleteSmkiSoftwareStandar,
  downloadSmkiSoftwareStandarDocx,
  SmkiSoftwareItem,
} from "@/services/api";
import {
  SoftwareLookupData,
  buildGroups,
  validateSoftwareForm,
  extractBlobErrorMessage,
  triggerDocxDownload,
} from "./softwareStandarUtils";
import {
  SoftwareFormResetOverrides,
  buildAddToGroupOverrides,
  buildCreateOverrides,
  buildEditOverrides,
  buildExportParams,
  buildSoftwarePayload,
  computeNextNomorKelompok,
  pickAvailableKategoris,
  pickAvailableTipes,
} from "./softwareStandarFormHelpers";

export type { SoftwareLookupData };
export { buildGroups };

const getErrMsg = (err: any, fallback: string) => err?.response?.data?.message || fallback;
const optStr = (v: string) => (v ? v : undefined);

export function useSoftwareStandar() {
  const [items, setItems] = useState<SmkiSoftwareItem[]>([]);
  const [stats, setStats] = useState({
    total_software: 0,
    total_lisensi: 0,
    total_opensource: 0,
    total_inhouse: 0,
    total_vendor: 0,
  });
  const [loading, setLoading] = useState(true);
  const [downloadingDocx, setDownloadingDocx] = useState(false);
  const [downloadingItemId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [kategoriId, setKategoriId] = useState<string>("");
  const [tipeSoftwareId, setTipeSoftwareId] = useState<string>("");
  const [penyediaBarangId, setPenyediaBarangId] = useState<string>("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });

  const [lookups, setLookups] = useState<SoftwareLookupData>({
    kategoris: [],
    tipe_softwares: [],
    penyedia_barangs: [],
    nomor_terpakai: [],
  });

  const availableKategoris = pickAvailableKategoris(lookups);
  const availableTipes = pickAvailableTipes(lookups);
  const defaultKatId = availableKategoris[0].id;
  const defaultTipeId = availableTipes[0].id;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SmkiSoftwareItem | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formNomorKelompok, setFormNomorKelompok] = useState<number | "">("");
  const [isNewKelompok, setIsNewKelompok] = useState(true);
  const [formNama, setFormNama] = useState("");
  const [formVersi, setFormVersi] = useState("");
  const [formKategoriId, setFormKategoriId] = useState<number | "">("");
  const [formTipeId, setFormTipeId] = useState<number | "">("");
  const [isCustomTipe, setIsCustomTipe] = useState(false);
  const [formTipeBaru, setFormTipeBaru] = useState("");
  const [formPenyediaId, setFormPenyediaId] = useState<number | "">("");
  const [isCustomVendor, setIsCustomVendor] = useState(false);
  const [formPenyediaBaru, setFormPenyediaBaru] = useState("");
  const [formKeterangan, setFormKeterangan] = useState("");
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportMode, setExportMode] = useState<"all" | "single">("all");
  const [exportSingleId, setExportSingleId] = useState<number | null>(null);
  const [exportNoDokumen, setExportNoDokumen] = useState("FR-017/KOM.03.05/ SANDIKAMI");
  const [exportNoRevisi, setExportNoRevisi] = useState("1.0");
  const [exportTanggalBerlaku, setExportTanggalBerlaku] = useState("07 Juli 2022");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<SmkiSoftwareItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLookups = async () => {
    try {
      const res = await getSmkiSoftwareStandarLookup();
      if (res?.success) setLookups(res.data);
    } catch (err) { console.error("Gagal memuat master lookup", err); }
  };

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await getSmkiSoftwareStandarList({
        search: optStr(search),
        kategori_id: optStr(kategoriId),
        tipe_software_id: optStr(tipeSoftwareId),
        penyedia_barang_id: optStr(penyediaBarangId),
        page,
        per_page: 10,
      });
      if (res?.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) setMeta(res.meta);
      }
    } catch (err: any) {
      toast.error(getErrMsg(err, "Gagal memuat daftar software standar"));
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchLookups(); }, []);
  useEffect(() => {
    const timer = setTimeout(() => fetchList(), 250);
    return () => clearTimeout(timer);
  }, [search, kategoriId, tipeSoftwareId, penyediaBarangId, page]);

  const handleResetFilter = () => {
    setSearch(""); setKategoriId(""); setTipeSoftwareId(""); setPenyediaBarangId(""); setPage(1);
  };

  const handleOpenExportModal = (mode: "all" | "single" = "all", itemId: number | null = null) => {
    setExportMode(mode);
    setExportSingleId(itemId);
    setIsExportModalOpen(true);
  };

  const handleDoExport = async () => {
    setDownloadingDocx(true);
    try {
      const params = buildExportParams({
        exportMode, exportSingleId, exportNoDokumen, exportNoRevisi, exportTanggalBerlaku,
        search, kategoriId, tipeSoftwareId, penyediaBarangId,
      });
      const blob = await downloadSmkiSoftwareStandarDocx(params);
      triggerDocxDownload(blob);
      toast.success("Dokumen FR-017 (DOCX) berhasil diunduh!");
      setIsExportModalOpen(false);
    } catch (err: any) {
      toast.error(await extractBlobErrorMessage(err));
    } finally {
      setDownloadingDocx(false);
    }
  };

  const getNextNomorKelompok = () => computeNextNomorKelompok(lookups.nomor_terpakai);

  const resetFormFields = (v: SoftwareFormResetOverrides) => {
    setIsEditMode(v.isEdit);
    setSelectedItem(v.item);
    setIsNewKelompok(v.isNew);
    setFormNomorKelompok(v.nomor);
    setFormNama(v.nama);
    setFormVersi(v.versi);
    setFormKategoriId(v.katId);
    setIsCustomTipe(false);
    setFormTipeBaru("");
    setFormTipeId(v.tipeId);
    setFormPenyediaId(v.penyediaId);
    setIsCustomVendor(false);
    setFormPenyediaBaru("");
    setFormKeterangan(v.ket);
    setIsModalOpen(true);
  };

  const handleOpenCreateModal = () =>
    resetFormFields(buildCreateOverrides(getNextNomorKelompok(), defaultKatId, defaultTipeId));

  const handleOpenAddToGroupModal = (nomorKelompok: number, ref: SmkiSoftwareItem) =>
    resetFormFields(buildAddToGroupOverrides(nomorKelompok, ref, defaultKatId, defaultTipeId));

  const handleOpenEditModal = (item: SmkiSoftwareItem) =>
    resetFormFields(buildEditOverrides(item, defaultKatId, defaultTipeId));

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateSoftwareForm({
      formNama, formVersi, formKategoriId, isCustomTipe,
      formTipeBaru, formTipeId, isCustomVendor, formPenyediaBaru,
    });
    if (validationErr) return void toast.error(validationErr);

    setSubmitting(true);
    try {
      const payload = buildSoftwarePayload({
        formNomorKelompok, formNama, formVersi, formKategoriId,
        isCustomTipe, formTipeId, formTipeBaru,
        isCustomVendor, formPenyediaId, formPenyediaBaru, formKeterangan,
      });
      const res = selectedItem
        ? await updateSmkiSoftwareStandar(selectedItem.id, payload)
        : await createSmkiSoftwareStandar(payload);
      toast.success(res?.message || "Data software standar berhasil disimpan!");
      setIsModalOpen(false);
      await fetchList();
      await fetchLookups();
    } catch (err: any) {
      toast.error(getErrMsg(err, "Gagal menyimpan data software standar"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDeleteModal = (item: SmkiSoftwareItem) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await deleteSmkiSoftwareStandar(itemToDelete.id);
      toast.success("Software berhasil dihapus dari daftar standar.");
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
      await fetchList();
    } catch (err: any) {
      toast.error(getErrMsg(err, "Gagal menghapus data"));
    } finally {
      setDeleting(false);
    }
  };

  return {
    items, stats, loading, downloadingDocx, downloadingItemId,
    search, setSearch, kategoriId, setKategoriId, tipeSoftwareId, setTipeSoftwareId,
    penyediaBarangId, setPenyediaBarangId, page, setPage, meta, lookups,
    availableKategoris, availableTipes, isModalOpen, setIsModalOpen, isEditMode,
    submitting, formNomorKelompok, setFormNomorKelompok, isNewKelompok, setIsNewKelompok,
    formNama, setFormNama, formVersi, setFormVersi, formKategoriId, setFormKategoriId,
    formTipeId, setFormTipeId, isCustomTipe, setIsCustomTipe, formTipeBaru, setFormTipeBaru,
    formPenyediaId, setFormPenyediaId, isCustomVendor, setIsCustomVendor,
    formPenyediaBaru, setFormPenyediaBaru, formKeterangan, setFormKeterangan,
    isExportModalOpen, setIsExportModalOpen, exportNoDokumen, setExportNoDokumen,
    exportNoRevisi, setExportNoRevisi, exportTanggalBerlaku, setExportTanggalBerlaku,
    isDeleteModalOpen, setIsDeleteModalOpen, itemToDelete, deleting,
    getNextNomorKelompok, handleResetFilter, handleOpenExportModal, handleDoExport,
    handleOpenCreateModal, handleOpenAddToGroupModal, handleOpenEditModal,
    handleSubmitForm, handleOpenDeleteModal, handleConfirmDelete,
    // Dipakai halaman untuk live-refresh setelah mini form NavBot menyimpan data.
    refreshData: fetchList,
  };
}
