"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createDaftarAsetVirtual,
  deleteDaftarAsetVirtual,
  fetchAllDaftarAsetVirtual,
  fetchDaftarAsetVirtual,
  getDaftarAsetVirtualErrorMessage,
  updateDaftarAsetVirtual,
} from "@/services/smki/daftarAsetVirtualService";
import {
  PageMode,
  SavedVirtualizationForm,
  VirtualizationForm,
  VirtualizationRow,
  createEmptyForm,
  createRow,
  getFilledRows,
  getRowsWithUniqueAssetCodes,
  getSequentialAssetCode,
} from "@/components/smki/virtualisasi/virtualisasiTypes";
import { exportVirtualisasiToDocx } from "@/components/smki/virtualisasi/exportVirtualisasiDocx";

export function useVirtualisasiPageState() {
  const [mode, setMode] = useState<PageMode>("dashboard");
  const [forms, setForms] = useState<SavedVirtualizationForm[]>([]);
  const [draft, setDraft] = useState<VirtualizationForm>(createEmptyForm);
  const [activeFormId, setActiveFormId] = useState<string | null>(null);
  const [activeDocument, setActiveDocument] = useState<SavedVirtualizationForm | null>(null);
  const [documentStatusFilter, setDocumentStatusFilter] = useState<"Semua Status" | "Draf" | "Tersimpan">("Semua Status");
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [storageReady, setStorageReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openingFormId, setOpeningFormId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportConfirmationOpen, setExportConfirmationOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const loadForms = async () => {
      try {
        const result = await fetchAllDaftarAsetVirtual();
        if (active) {
          setForms(result);
          setErrorMessage("");
        }
      } catch (error) {
        console.error("Gagal memuat daftar aset virtual dari API.", error);
        if (active) {
          setErrorMessage(getDaftarAsetVirtualErrorMessage(error, "Daftar aset virtual gagal dimuat dari server."));
        }
      } finally {
        if (active) setStorageReady(true);
      }
    };
    void loadForms();
    return () => { active = false; };
  }, []);

  const filteredForms = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    return forms.filter((form) => {
      const matchesStatus = documentStatusFilter === "Semua Status" || form.status === documentStatusFilter;
      const searchableFields = [
        form.kodeAset,
        form.namaAset,
        form.lokasiAset,
        form.noDokumen,
        ...form.rows.flatMap((row) => [row.kodeAset, row.namaInstance, row.hostname, row.alamat]),
      ];
      const matchesSearch = !query || searchableFields.some((value) => value.toLocaleLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [documentStatusFilter, forms, searchQuery]);

  const startNewForm = () => {
    setDraft(createEmptyForm());
    setActiveFormId(null);
    setActiveDocument(null);
    setErrorMessage("");
    setMode("form");
  };

  const updateDraft = (field: keyof Omit<VirtualizationForm, "rows">, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const updateRow = (id: number, field: keyof Omit<VirtualizationRow, "id">, value: string) => {
    setDraft((current) => ({
      ...current,
      rows: current.rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    }));
  };

  const addRow = () => {
    setDraft((current) => ({
      ...current,
      rows: [...current.rows, createRow(Math.max(0, ...current.rows.map((row) => row.id)) + 1)],
    }));
  };

  const removeRow = (id: number) => {
    setDraft((current) => ({
      ...current,
      rows: current.rows.length > 1 ? current.rows.filter((row) => row.id !== id) : current.rows,
    }));
  };

  const saveForm = async (status: "Draf" | "Tersimpan") => {
    if (saving) return;
    const filledRows = getFilledRows(draft.rows);

    if (status === "Tersimpan") {
      if (!draft.noDokumen.trim() || !draft.noRevisi.trim() || !draft.tanggalBerlaku.trim()) {
        setErrorMessage("Lengkapi nomor dokumen, nomor revisi, dan tanggal berlaku.");
        return;
      }
      if (!draft.kodeAset.trim() || !draft.namaAset.trim() || !draft.lokasiAset.trim()) {
        setErrorMessage("Lengkapi Kode Aset, Nama Aset, dan Lokasi Aset terlebih dahulu.");
        return;
      }
      if (filledRows.length === 0) {
        setErrorMessage("Isi setidaknya satu baris instance virtualisasi.");
        return;
      }
      const hasInvalidRow = filledRows.some(
        (row, index) => (!row.kodeAset.trim() && !getSequentialAssetCode(draft.kodeAset, index)) || !row.namaInstance.trim() || !row.klasifikasi,
      );
      if (hasInvalidRow) {
        setErrorMessage("Setiap baris instance yang diisi wajib memiliki Kode Aset, Nama Instance, dan Klasifikasi.");
        return;
      }
    } else {
      const hasAnyValue = [
        draft.noDokumen, draft.noRevisi, draft.tanggalBerlaku, draft.kodeAset, draft.namaAset, draft.lokasiAset,
        ...filledRows.flatMap((r) => [r.kodeAset, r.namaInstance, r.deskripsi, r.tipeVirtualisasi, r.alamat, r.hostname, r.spesifikasi, r.pemilik, r.klasifikasi]),
      ].some((value) => value.trim());
      if (!hasAnyValue) {
        setErrorMessage("Isi minimal satu data sebelum menyimpan draf.");
        return;
      }
    }

    const rowsWithUniqueCodes = getRowsWithUniqueAssetCodes(filledRows, draft.kodeAset);
    const payload = {
      status,
      no_dokumen: draft.noDokumen,
      no_revisi: draft.noRevisi,
      tanggal_berlaku: draft.tanggalBerlaku,
      kode_aset: draft.kodeAset,
      nama_aset: draft.namaAset,
      lokasi_aset: draft.lokasiAset,
      rows: rowsWithUniqueCodes.map((row) => ({
        kode_aset: row.kodeAset,
        nama_instance: row.namaInstance,
        deskripsi: row.deskripsi,
        tipe_virtualisasi: row.tipeVirtualisasi,
        alamat: row.alamat,
        hostname: row.hostname,
        spesifikasi: row.spesifikasi,
        pemilik: row.pemilik,
        klasifikasi: row.klasifikasi,
      })),
    };

    setSaving(true);
    try {
      const document = activeFormId
        ? await updateDaftarAsetVirtual(activeFormId, payload)
        : await createDaftarAsetVirtual(payload);
      setForms(activeFormId ? forms.map((f) => (f.id === activeFormId ? document : f)) : [document, ...forms]);
      setErrorMessage("");
      setActiveFormId(document.id);
      if (status === "Tersimpan") {
        setActiveDocument(document);
        setMode("document");
      } else {
        setMode("dashboard");
      }
    } catch (error) {
      console.error("Gagal menyimpan formulir aset virtualisasi ke API.", error);
      setErrorMessage(getDaftarAsetVirtualErrorMessage(error, "Formulir gagal disimpan ke server. Silakan coba lagi."));
    } finally {
      setSaving(false);
    }
  };

  const deleteForm = async (id: string) => {
    const form = forms.find((item) => item.id === id);
    if (!form || !window.confirm(`Hapus formulir aset "${form.namaAset}" dari daftar ini?`)) return;
    try {
      await deleteDaftarAsetVirtual(id);
      setForms((current) => current.filter((item) => item.id !== id));
      setErrorMessage("");
    } catch (error) {
      console.error("Gagal menghapus formulir aset virtualisasi dari API.", error);
      setErrorMessage(getDaftarAsetVirtualErrorMessage(error, "Formulir gagal dihapus dari server. Silakan coba lagi."));
    }
  };

  const openForm = async (form: SavedVirtualizationForm, target: "form" | "document") => {
    if (openingFormId) return;
    setOpeningFormId(form.id);
    setErrorMessage("");
    try {
      const detail = await fetchDaftarAsetVirtual(form.id);
      setForms((current) => current.map((item) => (item.id === detail.id ? detail : item)));
      if (target === "document") {
        setActiveDocument(detail);
        setMode("document");
        return;
      }
      setDraft({
        noDokumen: detail.noDokumen,
        noRevisi: detail.noRevisi,
        tanggalBerlaku: detail.tanggalBerlaku,
        kodeAset: detail.kodeAset,
        namaAset: detail.namaAset,
        lokasiAset: detail.lokasiAset,
        rows: detail.rows.length ? detail.rows : [createRow(1)],
      });
      setActiveFormId(detail.id);
      setActiveDocument(null);
      setMode("form");
    } catch (error) {
      console.error("Gagal memuat detail formulir aset virtualisasi.", error);
      setErrorMessage(getDaftarAsetVirtualErrorMessage(error, "Detail formulir gagal dimuat dari server."));
    } finally {
      setOpeningFormId(null);
    }
  };

  const exportDocx = async () => {
    if (exporting) return;
    if (filteredForms.length === 0) {
      setErrorMessage("Tidak ada formulir yang dapat diekspor. Tambahkan formulir atau sesuaikan pencarian dan filter.");
      return;
    }
    setExporting(true);
    setErrorMessage("");
    await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
    try {
      await exportVirtualisasiToDocx(filteredForms);
      setExportConfirmationOpen(false);
    } catch (error) {
      console.error("Gagal mengekspor daftar aset virtualisasi ke DOCX.", error);
      setErrorMessage(`Ekspor DOCX gagal: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setExporting(false);
    }
  };

  return {
    mode,
    setMode,
    forms,
    filteredForms,
    draft,
    activeFormId,
    activeDocument,
    documentStatusFilter,
    setDocumentStatusFilter,
    searchQuery,
    setSearchQuery,
    errorMessage,
    setErrorMessage,
    storageReady,
    saving,
    openingFormId,
    exporting,
    exportConfirmationOpen,
    setExportConfirmationOpen,
    startNewForm,
    updateDraft,
    updateRow,
    addRow,
    removeRow,
    saveForm,
    deleteForm,
    openForm,
    exportDocx,
  };
}
