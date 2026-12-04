import {
  BeritaAcaraItem,
  BeritaAcaraLookupData,
  DetailMediaItem,
} from "@/services/api";
import { formatTanggalIndo } from "./beritaAcaraDateUtils";

const str = (v?: string | null) => (v === null || v === undefined ? "" : v);
const nz = (v?: string | null) => {
  const s = str(v).trim();
  return s ? s : null;
};
const undefIfEmpty = (v: string) => (v ? v : undefined);

export function normalizeEditBaValues(item: BeritaAcaraItem) {
  return {
    nomorDokumen: str(item.nomor_dokumen),
    tanggalPelaksanaan: str(item.tanggal_pelaksanaan).substring(0, 10),
    alasan: str(item.alasan_penghancuran),
    pelaksanaId: item.id_pelaksana ? String(item.id_pelaksana) : "",
    pelaksanaCustom: str(item.nama_pelaksana),
    nipPelaksana: str(item.nip_pelaksana),
    diketahuiId: item.id_diketahui ? String(item.id_diketahui) : "",
    diketahuiCustom: str(item.nama_diketahui),
    nipDiketahui: str(item.nip_diketahui),
    mediaItems: Array.isArray(item.detail_media) ? [...item.detail_media] : [],
  };
}

export function validateBeritaAcaraForm(params: {
  formTanggalPelaksanaan: string;
  formAlasan: string;
  formPelaksanaId: string;
  formPelaksanaCustom: string;
  formDiketahuiId: string;
  formDiketahuiCustom: string;
  mediaCount: number;
}): string | null {
  const hasPelaksana = Boolean(params.formPelaksanaId || params.formPelaksanaCustom.trim());
  const hasDiketahui = Boolean(params.formDiketahuiId || params.formDiketahuiCustom.trim());
  const rules: [boolean, string][] = [
    [!params.formTanggalPelaksanaan, "Tanggal pelaksanaan kegiatan wajib dipilih!"],
    [!params.formAlasan.trim(), "Alasan penghancuran media wajib diisi!"],
    [!hasPelaksana, "Pelaksana kegiatan wajib dipilih atau diisi!"],
    [!hasDiketahui, "Pihak yang mengetahui wajib dipilih atau diisi!"],
    [params.mediaCount === 0, "Wajib menambahkan minimal 1 (satu) rincian media perangkat yang dihancurkan!"],
  ];
  const failed = rules.find(([bad]) => bad);
  return failed ? failed[1] : null;
}

export function buildBeritaAcaraPayload(params: {
  formNomorDokumen: string;
  formTanggalPelaksanaan: string;
  formAlasan: string;
  formPelaksanaId: string;
  formPelaksanaCustom: string;
  formNipPelaksana: string;
  formDiketahuiId: string;
  formDiketahuiCustom: string;
  formNipDiketahui: string;
  mediaItems: DetailMediaItem[];
}) {
  return {
    nomor_dokumen: undefIfEmpty(params.formNomorDokumen.trim()),
    tanggal_pelaksanaan: params.formTanggalPelaksanaan,
    alasan_penghancuran: params.formAlasan.trim(),
    id_pelaksana: params.formPelaksanaId ? Number(params.formPelaksanaId) : null,
    id_diketahui: params.formDiketahuiId ? Number(params.formDiketahuiId) : null,
    nama_pelaksana: undefIfEmpty(params.formPelaksanaCustom.trim()),
    nip_pelaksana: nz(params.formNipPelaksana),
    nama_diketahui: undefIfEmpty(params.formDiketahuiCustom.trim()),
    nip_diketahui: nz(params.formNipDiketahui),
    detail_media: params.mediaItems.map((m, idx) => ({
      no_urut: idx + 1,
      nama_perangkat: m.nama_perangkat,
      spesifikasi: nz(m.spesifikasi),
      jenis_media: nz(m.jenis_media),
      serial_number: nz(m.serial_number),
      jumlah: Number(m.jumlah) || 1,
      satuan: str(m.satuan) || "Unit",
      keterangan: nz(m.keterangan),
    })),
  };
}

export function resolveExportDefaults(
  item: BeritaAcaraItem | undefined,
  items: BeritaAcaraItem[],
  lookups: BeritaAcaraLookupData
) {
  const target = item || items[0] || null;
  const docNo = str(target?.nomor_dokumen) || lookups.recommended_doc_no;
  const revisi = lookups.default_revisi;
  const tanggalBerlaku = target?.tanggal_pelaksanaan
    ? formatTanggalIndo(target.tanggal_pelaksanaan)
    : lookups.default_berlaku;
  return { target, docNo, revisi, tanggalBerlaku };
}

export function triggerBaDocxDownload(blob: Blob, exportDocNo: string) {
  const dateClean = new Date().toISOString().slice(0, 10);
  const docClean = (exportDocNo || "FR014").replace(/[^a-zA-Z0-9_\-]/g, "_");
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `FR014_SMKI_Berita_Acara_${docClean}_${dateClean}.docx`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}
