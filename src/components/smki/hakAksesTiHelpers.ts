import { HakAksesTiLookupData } from "@/services/api";

export const JENIS_ORDER = [
  "OS (Admin)",
  "Aplikasi",
  "Database",
  "Internet",
  "Teleworking",
  "Lainnya",
];

export const SIFAT_OPTIONS = [
  {
    value: "Permanen",
    desc: "Berlaku selama masa penugasan aktif di unit kerja terkait.",
  },
  {
    value: "Rutin",
    desc: "Berlaku untuk proyek, kontrak, atau masa penugasan terbatas.",
  },
  {
    value: "Sementara",
    desc: "Berlaku untuk tugas tertentu dengan periode jelas.",
  },
];

const str = (v?: string | null) => (v === null || v === undefined ? "" : v);
const nz = (v?: string | null) => {
  const s = str(v).trim();
  return s ? s : null;
};
const dateSlice = (v?: string | null) => (v ? String(v).slice(0, 10) : "");
const idToStr = (v?: number | string | null) => (v ? String(v) : "");

export function sortJenisAksesList(lookups: HakAksesTiLookupData | null) {
  const list = lookups?.jenis_akses ?? [];
  const rank = (name?: string) => {
    const idx = JENIS_ORDER.indexOf(str(name));
    return idx === -1 ? 99 : idx;
  };
  return [...list].sort((a, b) => rank(a.nama_akses) - rank(b.nama_akses));
}

export function normalizeTiDetailValues(d: any) {
  const jenisList = Array.isArray(d.jenis_akses) ? d.jenis_akses : [];
  return {
    namaPemohon: str(d.nama_pemohon),
    nip: str(d.nip_id_pegawai),
    kontak: str(d.kontak_person),
    jabatan: str(d.jabatan),
    unitKerja: idToStr(d.id_unit_kerja),
    email: str(d.email),
    jenisPermohonan: idToStr(d.id_jenis_permohonan),
    masaMulai: dateSlice(d.masa_berlaku_mulai),
    masaSelesai: dateSlice(d.masa_berlaku_selesai),
    selectedJenis: jenisList.map((j: { id_jenis_akses?: number }) => j.id_jenis_akses as number),
    sistemLainnya: str(d.sistem_lainnya),
    keperluan: str(d.keperluan),
    sifat: d.sifat_akses || "Permanen",
    level: idToStr(d.id_level_akses),
    waktu: d.waktu_akses || "Jam Kerja",
    waktuLainnya: str(d.waktu_akses_lainnya),
    persetujuan: Boolean(d.persetujuan_ketentuan),
    atasanNama: str(d.atasan_nama),
    atasanNip: str(d.atasan_nip),
    pjNama: str(d.penanggung_jawab_nama),
    pjNip: str(d.penanggung_jawab_nip),
    agenNama: str(d.agen_nama),
    agenNip: str(d.agen_nip),
  };
}

export function validateHakAksesTiForm(params: {
  namaPemohon: string;
  unitKerja: string;
  jenisPermohonan: string;
  selectedJenis: number[];
  waktu: string;
  waktuLainnya: string;
  persetujuan: boolean;
}): string | null {
  const rules: [boolean, string][] = [
    [!params.namaPemohon.trim(), "Nama lengkap pemohon wajib diisi!"],
    [!params.unitKerja, "Unit kerja / bidang wajib dipilih!"],
    [!params.jenisPermohonan, "Jenis permohonan wajib dipilih!"],
    [params.selectedJenis.length === 0, "Pilih minimal satu sistem/aplikasi/aset yang diakses!"],
    [params.waktu === "Lainnya" && !params.waktuLainnya.trim(), "Sebutkan jadwal waktu akses lainnya!"],
    [!params.persetujuan, "Pemohon harus menyetujui ketentuan keamanan!"],
  ];
  const failed = rules.find(([bad]) => bad);
  return failed ? failed[1] : null;
}

export function buildHakAksesTiPayload(params: {
  namaPemohon: string;
  nip: string;
  kontak: string;
  jabatan: string;
  unitKerja: string;
  email: string;
  jenisPermohonan: string;
  masaMulai: string;
  masaSelesai: string;
  selectedJenis: number[];
  sistemLainnya: string;
  keperluan: string;
  sifat: string;
  level: string;
  waktu: string;
  waktuLainnya: string;
  persetujuan: boolean;
  atasanNama: string;
  atasanNip: string;
  pjNama: string;
  pjNip: string;
  agenNama: string;
  agenNip: string;
}) {
  return {
    nama_pemohon: params.namaPemohon.trim(),
    nip_id_pegawai: nz(params.nip),
    kontak_person: nz(params.kontak),
    jabatan: nz(params.jabatan),
    id_unit_kerja: Number(params.unitKerja),
    email: nz(params.email),
    id_jenis_permohonan: Number(params.jenisPermohonan),
    masa_berlaku_mulai: nz(params.masaMulai),
    masa_berlaku_selesai: nz(params.masaSelesai),
    jenis_akses: params.selectedJenis,
    sistem_lainnya: nz(params.sistemLainnya),
    keperluan: nz(params.keperluan),
    sifat_akses: params.sifat,
    id_level_akses: params.level ? Number(params.level) : null,
    waktu_akses: params.waktu,
    waktu_akses_lainnya: params.waktu === "Lainnya" ? params.waktuLainnya.trim() : null,
    persetujuan_ketentuan: params.persetujuan,
    atasan_nama: nz(params.atasanNama),
    atasan_nip: nz(params.atasanNip),
    penanggung_jawab_nama: nz(params.pjNama),
    penanggung_jawab_nip: nz(params.pjNip),
    agen_nama: nz(params.agenNama),
    agen_nip: nz(params.agenNip),
  };
}
