import { HakAksesFisikItem, HakAksesFisikLookupData } from "@/services/api";

const todayStr = () => new Date().toISOString().slice(0, 10);
const str = (v?: string | null) => v || "";
const nz = (v?: string | null) => str(v).trim() || null;

export interface HakAksesFisikFormValues {
  nomorDokumen: string;
  tanggalPengajuan: string;
  selectedPegawaiId: string;
  namaPemohon: string;
  nip: string;
  jabatan: string;
  unitKerja: string;
  noHandphone: string;
  email: string;
  jenisPermintaan: string;
  sifatAkses: string;
  waktuAkses: string;
  waktuAksesLainnya: string;
  berlakuSampai: string;
  ruanganAkses: string[];
  keperluanAlasan: string[];
  keperluanLainnya: string;
  atasanNama: string;
  atasanNip: string;
  pjNama: string;
  pjNip: string;
  agenNama: string;
  agenNip: string;
}

export function normalizeFisikInitialValues(
  item: HakAksesFisikItem | null,
  lookups: HakAksesFisikLookupData | null
): HakAksesFisikFormValues {
  if (!item) {
    return {
      nomorDokumen: str(lookups?.next_nomor_dokumen),
      tanggalPengajuan: todayStr(),
      selectedPegawaiId: "",
      namaPemohon: "",
      nip: "",
      jabatan: "IT / Developer",
      unitKerja: "Bidang Aplikasi Informatika",
      noHandphone: "",
      email: "",
      jenisPermintaan: "Pendaftaran",
      sifatAkses: "Permanen",
      waktuAkses: "7 x 24 jam",
      waktuAksesLainnya: "",
      berlakuSampai: "",
      ruanganAkses: ["Data Center"],
      keperluanAlasan: ["Monitoring"],
      keperluanLainnya: "",
      atasanNama: "",
      atasanNip: "",
      pjNama: "",
      pjNip: "",
      agenNama: "",
      agenNip: "",
    };
  }
  const tgl = item.tanggal_pengajuan ? String(item.tanggal_pengajuan).slice(0, 10) : todayStr();
  return {
    nomorDokumen: str(item.nomor_dokumen),
    tanggalPengajuan: tgl,
    selectedPegawaiId: item.pegawai_id ? String(item.pegawai_id) : "",
    namaPemohon: str(item.nama_pemohon),
    nip: str(item.nip),
    jabatan: str(item.jabatan),
    unitKerja: item.unit_kerja || "Bidang Aplikasi Informatika",
    noHandphone: str(item.no_handphone),
    email: str(item.email),
    jenisPermintaan: item.jenis_permintaan || "Pendaftaran",
    sifatAkses: item.sifat_akses || "Permanen",
    waktuAkses: item.waktu_akses || "7 x 24 jam",
    waktuAksesLainnya: str(item.waktu_akses_lainnya),
    berlakuSampai: item.berlaku_sampai ? String(item.berlaku_sampai).slice(0, 10) : "",
    ruanganAkses: Array.isArray(item.ruangan_akses) ? item.ruangan_akses : ["Data Center"],
    keperluanAlasan: Array.isArray(item.keperluan_alasan) ? item.keperluan_alasan : ["Monitoring"],
    keperluanLainnya: str(item.keperluan_lainnya),
    atasanNama: str(item.atasan_nama),
    atasanNip: str(item.atasan_nip),
    pjNama: str(item.penanggung_jawab_nama),
    pjNip: str(item.penanggung_jawab_nip),
    agenNama: str(item.agen_nama),
    agenNip: str(item.agen_nip),
  };
}

export function buildHakAksesFisikPayload(
  v: HakAksesFisikFormValues,
  item: HakAksesFisikItem | null
): Partial<HakAksesFisikItem> {
  const isSementara = v.sifatAkses === "Sementara" && Boolean(v.berlakuSampai);
  return {
    nomor_dokumen: v.nomorDokumen.trim() || undefined,
    tanggal_pengajuan: v.tanggalPengajuan,
    pegawai_id: v.selectedPegawaiId ? Number(v.selectedPegawaiId) : null,
    nama_pemohon: v.namaPemohon.trim(),
    nip: nz(v.nip),
    jabatan: nz(v.jabatan),
    unit_kerja: nz(v.unitKerja),
    no_handphone: nz(v.noHandphone),
    email: nz(v.email),
    jenis_permintaan: v.jenisPermintaan,
    sifat_akses: v.sifatAkses,
    waktu_akses: v.waktuAkses,
    waktu_akses_lainnya: v.waktuAkses === "Lainnya" ? v.waktuAksesLainnya : null,
    berlaku_sampai: isSementara ? v.berlakuSampai : null,
    ruangan_akses: v.ruanganAkses,
    keperluan_alasan: v.keperluanAlasan,
    keperluan_lainnya: nz(v.keperluanLainnya),
    status_pengajuan: item?.status_pengajuan || "Approved",
    pemohon_nama: v.namaPemohon.trim(),
    pemohon_nip: nz(v.nip),
    atasan_nama: nz(v.atasanNama),
    atasan_nip: nz(v.atasanNip),
    penanggung_jawab_nama: nz(v.pjNama),
    penanggung_jawab_nip: nz(v.pjNip),
    agen_nama: nz(v.agenNama),
    agen_nip: nz(v.agenNip),
  };
}

export function readStoredUserProfile(): Record<string, string> | null {
  try {
    const userStr = typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (userStr) return JSON.parse(userStr);
  } catch {
    // ignore
  }
  return null;
}
