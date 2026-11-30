import {
  DEFAULT_NOMOR_DOKUMEN,
  LAMPIRAN_ACCEPT,
  LAMPIRAN_MAKS_BERKAS,
  LAMPIRAN_MAKS_KB,
  extractMessage,
  type PerubahanIt,
  type PerubahanItInput,
  type PerubahanItLookup,
} from "@/services/smki/perubahanIt";
import { waktuDefault } from "./formHelpers";

const str = (v: string | null | undefined) => (v === null || v === undefined ? "" : v);
const idStr = (v?: number | string | null) => (v ? String(v) : "");
const fallback = (v: string | null | undefined, def: string) => (v ? v : def);

export function mapDetailToPerubahanInput(data: PerubahanIt): PerubahanItInput {
  const w = waktuDefault();
  return {
    nomor_dokumen: fallback(data.nomor_dokumen, DEFAULT_NOMOR_DOKUMEN),
    judul: str(data.judul),
    unit_kerja_id: idStr(data.unit_kerja_id),
    perangkat_daerah: str(data.perangkat_daerah),
    nomor_surat_kontak: str(data.nomor_surat_kontak),
    jenis_perubahan: str(data.jenis_perubahan) as PerubahanItInput["jenis_perubahan"],
    perubahan_diharapkan: str(data.perubahan_diharapkan),
    latar_belakang: str(data.latar_belakang),
    rincian_perubahan: str(data.rincian_perubahan),
    tingkat_risiko: str(data.tingkat_risiko) as PerubahanItInput["tingkat_risiko"],
    keterangan_risiko: str(data.keterangan_risiko),
    solusi_diharapkan: str(data.solusi_diharapkan),
    risiko_perubahan: str(data.risiko_perubahan),
    alternatif_perubahan: str(data.alternatif_perubahan),
    estimasi_biaya: data.estimasi_biaya ? String(Math.round(data.estimasi_biaya)) : "",
    tanggal_perubahan: fallback(data.tanggal_perubahan, w.tanggal),
    jam_mulai: fallback(data.jam_mulai, w.mulai),
    jam_selesai: fallback(data.jam_selesai, w.selesai),
    diterima_oleh_id: idStr(data.diterima_oleh_id),
    disetujui_oleh_id: idStr(data.disetujui_oleh_id),
    dilaksanakan_oleh_id: idStr(data.dilaksanakan_oleh_id),
  };
}

export function applyDefaultCreateValues(prev: PerubahanItInput, opsi: PerubahanItLookup): PerubahanItInput {
  const w = waktuDefault();
  const singlePd = opsi.perangkat_daerah.length === 1 ? opsi.perangkat_daerah[0] : prev.perangkat_daerah;
  return {
    ...prev,
    nomor_dokumen: fallback(prev.nomor_dokumen, DEFAULT_NOMOR_DOKUMEN),
    perangkat_daerah: singlePd,
    tanggal_perubahan: fallback(prev.tanggal_perubahan, w.tanggal),
    jam_mulai: fallback(prev.jam_mulai, w.mulai),
    jam_selesai: fallback(prev.jam_selesai, w.selesai),
  };
}

export function formatLoadError(err: any): string {
  if (err?.response?.status === 404) {
    return "Data perubahan TI tidak ditemukan.";
  }
  return extractMessage(err, "Gagal memuat data formulir.");
}

export function filterPickedLampiran(picked: File[], totalLampiran: number): { accepted: File[]; errorMsg: string } {
  const allowed = LAMPIRAN_ACCEPT.split(",");
  const extOk = (f: File) => allowed.some((ext) => f.name.toLowerCase().endsWith(ext));
  const maxBytes = LAMPIRAN_MAKS_KB * 1024;

  const salahTipe = picked.filter((f) => !extOk(f));
  const validExt = picked.filter(extOk);
  const tooBig = validExt.filter((f) => f.size > maxBytes);
  const ok = validExt.filter((f) => f.size <= maxBytes);
  const ruang = Math.max(0, LAMPIRAN_MAKS_BERKAS - totalLampiran);

  let errorMsg = "";
  if (salahTipe.length > 0) {
    errorMsg = `${salahTipe.map((f) => f.name).join(", ")} bukan format yang didukung (PDF, DOCX, XLSX, JPG, PNG).`;
  } else if (tooBig.length > 0) {
    errorMsg = `${tooBig.map((f) => f.name).join(", ")} melebihi ${LAMPIRAN_MAKS_KB / 1024} MB.`;
  } else if (ok.length > ruang) {
    errorMsg = `Lampiran maksimal ${LAMPIRAN_MAKS_BERKAS} berkas.`;
  }

  return { accepted: ok.slice(0, ruang), errorMsg };
}

export function resolveDraftButtonLabel(saving: null | "draft" | "ajukan", mode: "create" | "edit", dikembalikan: boolean): string {
  if (saving === "draft") return "Menyimpan...";
  if (mode === "edit" && !dikembalikan) return "Simpan Perubahan";
  return "Simpan Draf";
}
