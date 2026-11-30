import { SmkiSoftwareItem } from "@/services/api";
import { DEFAULT_KATEGORIS, DEFAULT_TIPES, SoftwareLookupData } from "./softwareStandarUtils";

const str = (v?: string | null) => (v === null || v === undefined ? "" : v);
const undefIfEmpty = (v: string) => (v ? v : undefined);

export const pickAvailableKategoris = (lookups: SoftwareLookupData) =>
  lookups.kategoris.length > 0 ? lookups.kategoris : DEFAULT_KATEGORIS;

export const pickAvailableTipes = (lookups: SoftwareLookupData) =>
  lookups.tipe_softwares.length > 0 ? lookups.tipe_softwares : DEFAULT_TIPES;

export const computeNextNomorKelompok = (nomorTerpakai?: number[]) => {
  const existing = Array.isArray(nomorTerpakai) ? nomorTerpakai : [];
  return existing.length === 0 ? 1 : Math.max(...existing) + 1;
};

export interface SoftwareFormResetOverrides {
  isEdit: boolean;
  item: SmkiSoftwareItem | null;
  isNew: boolean;
  nomor: number | "";
  nama: string;
  versi: string;
  katId: number | "";
  tipeId: number | "";
  penyediaId: number | "";
  ket: string;
}

export function buildCreateOverrides(nextNomor: number, defaultKatId: number, defaultTipeId: number): SoftwareFormResetOverrides {
  return {
    isEdit: false,
    item: null,
    isNew: true,
    nomor: nextNomor,
    nama: "",
    versi: "",
    katId: defaultKatId,
    tipeId: defaultTipeId,
    penyediaId: "",
    ket: "",
  };
}

export function buildAddToGroupOverrides(
  nomorKelompok: number,
  ref: SmkiSoftwareItem,
  defaultKatId: number,
  defaultTipeId: number
): SoftwareFormResetOverrides {
  return {
    isEdit: false,
    item: null,
    isNew: false,
    nomor: nomorKelompok,
    nama: str(ref.nama_software),
    versi: "",
    katId: ref.kategori_id ? ref.kategori_id : defaultKatId,
    tipeId: ref.tipe_software_id ? ref.tipe_software_id : defaultTipeId,
    penyediaId: ref.penyedia_barang_id ? ref.penyedia_barang_id : "",
    ket: "",
  };
}

export function buildEditOverrides(
  item: SmkiSoftwareItem,
  defaultKatId: number,
  defaultTipeId: number
): SoftwareFormResetOverrides {
  const rawNomor = item.nomor_kelompok;
  const hasGroup = typeof rawNomor === "number";
  return {
    isEdit: true,
    item,
    isNew: !hasGroup,
    nomor: hasGroup ? rawNomor : "",
    nama: str(item.nama_software),
    versi: str(item.versi),
    katId: item.kategori_id ? item.kategori_id : defaultKatId,
    tipeId: item.tipe_software_id ? item.tipe_software_id : defaultTipeId,
    penyediaId: item.penyedia_barang_id ? item.penyedia_barang_id : "",
    ket: str(item.keterangan),
  };
}

export function buildSoftwarePayload(params: {
  formNomorKelompok: number | "";
  formNama: string;
  formVersi: string;
  formKategoriId: number | "";
  isCustomTipe: boolean;
  formTipeId: number | "";
  formTipeBaru: string;
  isCustomVendor: boolean;
  formPenyediaId: number | "";
  formPenyediaBaru: string;
  formKeterangan: string;
}) {
  const toNumOrNull = (val: number | "", isCustom: boolean) => {
    if (isCustom) return null;
    return val ? Number(val) : null;
  };
  return {
    nomor_kelompok: params.formNomorKelompok !== "" ? Number(params.formNomorKelompok) : null,
    nama_software: params.formNama.trim(),
    versi: params.formVersi.trim(),
    kategori_id: Number(params.formKategoriId),
    tipe_software_id: toNumOrNull(params.formTipeId, params.isCustomTipe),
    tipe_software_baru: params.isCustomTipe ? params.formTipeBaru.trim() : undefined,
    penyedia_barang_id: toNumOrNull(params.formPenyediaId, params.isCustomVendor),
    penyedia_baru: params.isCustomVendor ? params.formPenyediaBaru.trim() : undefined,
    keterangan: undefIfEmpty(params.formKeterangan.trim()),
  };
}

export function buildExportParams(params: {
  exportMode: "all" | "single";
  exportSingleId: number | null;
  exportNoDokumen: string;
  exportNoRevisi: string;
  exportTanggalBerlaku: string;
  search: string;
  kategoriId: string;
  tipeSoftwareId: string;
  penyediaBarangId: string;
}) {
  const out: Record<string, any> = {
    no_dokumen: undefIfEmpty(params.exportNoDokumen),
    no_revisi: undefIfEmpty(params.exportNoRevisi),
    tanggal_berlaku: undefIfEmpty(params.exportTanggalBerlaku),
  };
  if (params.exportMode === "single" && params.exportSingleId) {
    out.id = params.exportSingleId;
    return out;
  }
  out.search = undefIfEmpty(params.search);
  out.kategori_id = undefIfEmpty(params.kategoriId);
  out.tipe_software_id = undefIfEmpty(params.tipeSoftwareId);
  out.penyedia_barang_id = undefIfEmpty(params.penyediaBarangId);
  return out;
}
