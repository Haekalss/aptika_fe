export type StatusPerubahan =
  | "draft"
  | "diajukan"
  | "dikembalikan"
  | "diterima"
  | "ditolak"
  | "disetujui"
  | "dilaksanakan";

export type JenisPerubahan = "permintaan_baru" | "peningkatan_sistem" | "perbaikan_sistem";
export type TingkatRisiko = "malapetaka" | "sangat_berat" | "berat" | "agak_berat" | "tidak_berat";

export type AksiPerubahan =
  | "ajukan"
  | "terima"
  | "kembalikan"
  | "setujui"
  | "tolak"
  | "laksanakan"
  | "simpan_catatan";

/** BARU: nomor dokumen default pada kop formulir (dipakai bila kosong). */
export const DEFAULT_NOMOR_DOKUMEN = "";

export const STATUS_OPTIONS: { value: StatusPerubahan; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "diajukan", label: "Diajukan" },
  { value: "dikembalikan", label: "Dikembalikan" },
  { value: "diterima", label: "Diterima" },
  { value: "ditolak", label: "Ditolak" },
  { value: "disetujui", label: "Disetujui" },
  { value: "dilaksanakan", label: "Dilaksanakan" },
];

export const JENIS_OPTIONS: { value: JenisPerubahan; label: string; desc: string }[] = [
  { value: "permintaan_baru", label: "Permintaan Baru", desc: "Pengadaan layanan atau sistem baru" },
  { value: "peningkatan_sistem", label: "Peningkatan Sistem", desc: "Penambahan kapasitas atau fitur" },
  { value: "perbaikan_sistem", label: "Perbaikan Sistem", desc: "Penanganan kendala atau gangguan" },
];

export const RISIKO_OPTIONS: { value: TingkatRisiko; label: string }[] = [
  { value: "malapetaka", label: "Malapetaka" },
  { value: "sangat_berat", label: "Sangat Berat" },
  { value: "berat", label: "Berat" },
  { value: "agak_berat", label: "Agak Berat" },
  { value: "tidak_berat", label: "Tidak Berat" },
];

export const statusLabel = (s: string) => STATUS_OPTIONS.find((o) => o.value === s)?.label ?? s;
export const jenisLabel = (s?: string | null) => JENIS_OPTIONS.find((o) => o.value === s)?.label ?? "-";
export const risikoLabel = (s?: string | null) => RISIKO_OPTIONS.find((o) => o.value === s)?.label ?? "-";

/** Label untuk kode aksi di riwayat tahapan. */
export const AKSI_RIWAYAT_LABEL: Record<string, string> = {
  draft_dibuat: "Draft dibuat",
  ajukan: "Diajukan",
  ajukan_ulang: "Diajukan ulang",
  terima: "Diterima Koordinator Agen",
  kembalikan: "Dikembalikan ke Pemohon",
  setujui: "Disetujui Penanggung Jawab Perangkat",
  tolak: "Ditolak Penanggung Jawab Perangkat",
  laksanakan: "Dilaksanakan Agen",
  catatan_pelaksanaan: "Catatan pelaksanaan diperbarui",
};

export interface Lampiran {
  id: number;
  nama_asli: string;
  mime: string | null;
  ukuran: number;
}

export interface RiwayatItem {
  id: number;
  aksi: string;
  status_dari: StatusPerubahan | null;
  status_ke: StatusPerubahan;
  catatan: string | null;
  nama_user: string;
  waktu: string | null;
}

export interface IzinPerubahan {
  can_edit: boolean;
  can_ajukan: boolean;
  can_delete: boolean;
  can_terima: boolean;
  can_kembalikan: boolean;
  can_setujui: boolean;
  can_tolak: boolean;
  can_laksanakan: boolean;
}

export interface PerubahanIt {
  id: number;
  no_rfc: string;
  tanggal: string | null;
  nomor_dokumen: string | null;
  judul: string | null;
  pemohon: string | null;
  unit_kerja_id: number | null;
  unit_kerja: string | null;
  perangkat_daerah: string | null;
  nomor_surat_kontak: string | null;
  jenis_perubahan: JenisPerubahan | null;
  perubahan_diharapkan: string | null;
  latar_belakang: string | null;
  rincian_perubahan: string | null;
  tingkat_risiko: TingkatRisiko | null;
  keterangan_risiko: string | null;
  solusi_diharapkan: string | null;
  risiko_perubahan: string | null;
  alternatif_perubahan: string | null;
  estimasi_biaya: number | null;
  tanggal_perubahan: string | null;
  jam_mulai: string | null;
  jam_selesai: string | null;
  status: StatusPerubahan;
  status_label: string;
  jenis_perubahan_label: string | null;
  tingkat_risiko_label: string | null;
  tanggal_diajukan: string | null;
  catatan_pengembalian: string | null;
  diterima_oleh_id: number | null;
  diterima_oleh_nama: string | null;
  diterima_pada: string | null;
  disetujui_oleh_id: number | null;
  disetujui_oleh_nama: string | null;
  disetujui_pada: string | null;
  alasan_penolakan: string | null;
  dilaksanakan_oleh_id: number | null;
  dilaksanakan_oleh_nama: string | null;
  dilaksanakan_pada: string | null;
  tanggal_pelaksanaan: string | null;
  catatan_pelaksanaan: string | null;
  created_by: number | null;
  created_at: string | null;
  updated_at: string | null;
  izin: IzinPerubahan;
  lampiran: Lampiran[];
  riwayat: RiwayatItem[];
}

export interface PerubahanItInput {
  nomor_dokumen: string;
  judul: string;
  unit_kerja_id: string;
  perangkat_daerah: string;
  nomor_surat_kontak: string;
  jenis_perubahan: JenisPerubahan | "";
  perubahan_diharapkan: string;
  latar_belakang: string;
  rincian_perubahan: string;
  tingkat_risiko: TingkatRisiko | "";
  keterangan_risiko: string;
  solusi_diharapkan: string;
  risiko_perubahan: string;
  alternatif_perubahan: string;
  estimasi_biaya: string;
  tanggal_perubahan: string;
  jam_mulai: string;
  jam_selesai: string;
  diterima_oleh_id: string;
  disetujui_oleh_id: string;
  dilaksanakan_oleh_id: string;
}

export const FORM_FIELDS: (keyof PerubahanItInput)[] = [
  "nomor_dokumen",
  "judul",
  "unit_kerja_id",
  "perangkat_daerah",
  "nomor_surat_kontak",
  "jenis_perubahan",
  "perubahan_diharapkan",
  "latar_belakang",
  "rincian_perubahan",
  "tingkat_risiko",
  "keterangan_risiko",
  "solusi_diharapkan",
  "risiko_perubahan",
  "alternatif_perubahan",
  "estimasi_biaya",
  "tanggal_perubahan",
  "jam_mulai",
  "jam_selesai",
  "diterima_oleh_id",
  "disetujui_oleh_id",
  "dilaksanakan_oleh_id",
];

export const LAMPIRAN_MAKS_BERKAS = 5;
export const LAMPIRAN_MAKS_KB = 10240;
export const LAMPIRAN_ACCEPT = ".pdf,.docx,.xlsx,.png,.jpg,.jpeg";

export interface PerubahanItStats {
  total: number;
  draft: number;
  diajukan: number;
  dikembalikan: number;
  diterima: number;
  ditolak: number;
  disetujui: number;
  dilaksanakan: number;
}

export interface PerubahanItListMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PerubahanItListParams {
  search?: string;
  status?: string;
  jenis_perubahan?: string;
  tingkat_risiko?: string;
  unit_kerja_id?: string;
  page?: number;
  per_page?: number;
}

export interface PerubahanItListResult {
  data: PerubahanIt[];
  stats: PerubahanItStats;
  meta: PerubahanItListMeta;
}

export interface AksiPayload {
  catatan?: string;
  tanggal_pelaksanaan?: string;
}

export interface UnitKerjaOption {
  id: number;
  nama: string;
}

export interface PenggunaOption {
  id: number;
  nama: string;
  punya_spesimen: boolean;
}

export interface PerubahanItLookup {
  unit_kerja: UnitKerjaOption[];
  perangkat_daerah: string[];
  pengguna: PenggunaOption[];
}

export interface SimpanOptions {
  aksiSimpan: "draft" | "ajukan";
  lampiranBaru?: File[];
  hapusLampiranIds?: number[];
}
