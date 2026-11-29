import { api } from './client';

// â”€â”€â”€ SMKI: SCREENING KARYAWAN OUTSOURCING (FR-012/KOM.03.05/SANDIKAMI) â”€â”€â”€â”€â”€â”€â”€â”€
export interface JabatanItem {
  id_jabatan: number;
  nama_jabatan: string;
}

export interface MasterBidangItem {
  id_bidang: number;
  nama_bidang: string;
}

export interface ItemScreeningItem {
  id_item: number;
  nama_item: string;
}

export interface DetailScreeningItem {
  id_detail?: number;
  id_screening?: number;
  id_item: number;
  status: "Ada" | "Tidak";
  keterangan: string | null;
  kesimpulan?: string | null;
  catatan?: string | null;
  item?: ItemScreeningItem;
}

export interface ScreeningKaryawanItem {
  id_screening: number;
  nama_karyawan: string;
  id_jabatan: number;
  id_bidang: number;
  tahun: number;
  id_detail?: number | null;
  tanggal_screening: string;
  kesimpulan: "Perlu melengkapi administrasi" | "Administrasi Lengkap";
  catatan?: string | null;
  nama_verifikator?: string | null;
  nip_verifikator?: string | null;
  ditandatangani_di?: string | null;
  tanggal_ttd?: string | null;
  created_at?: string;
  updated_at?: string;
  jabatan?: JabatanItem;
  bidang?: MasterBidangItem;
  details?: DetailScreeningItem[];
}

export interface ScreeningKaryawanStats {
  total_screening: number;
  total_karyawan: number;
  tahun_periode: number;
  status_lengkap: number;
  status_perlu_melengkapi: number;
}

export interface ScreeningKaryawanLookupData {
  jabatan: JabatanItem[];
  bidang: MasterBidangItem[];
  items: ItemScreeningItem[];
  tahun_options: number[];
  kesimpulan_options: string[];
}

export interface ScreeningKaryawanPayload {
  nama_karyawan: string;
  id_jabatan: number;
  id_bidang: number;
  tahun: number;
  tanggal_screening: string;
  kesimpulan: string;
  catatan?: string | null;
  nama_verifikator?: string | null;
  nip_verifikator?: string | null;
  ditandatangani_di?: string | null;
  tanggal_ttd?: string | null;
  details: {
    id_item: number;
    status: "Ada" | "Tidak";
    keterangan?: string | null;
  }[];
}

export const getScreeningKaryawanList = async (params?: {
  search?: string;
  tahun?: string | number;
  id_bidang?: string | number;
  kesimpulan?: string;
  page?: number;
  per_page?: number;
}) => {
  const res = await api.get("/smki/screening-karyawan", { params });
  return res.data;
};

export const getScreeningKaryawanLookup = async () => {
  const res = await api.get("/smki/screening-karyawan/lookup");
  return res.data;
};

export const getScreeningKaryawanDetail = async (id: number) => {
  const res = await api.get(`/smki/screening-karyawan/${id}`);
  return res.data;
};

export const createScreeningKaryawan = async (payload: ScreeningKaryawanPayload) => {
  const res = await api.post("/smki/screening-karyawan", payload);
  return res.data;
};

export const updateScreeningKaryawan = async (
  id: number,
  payload: Partial<ScreeningKaryawanPayload>
) => {
  const res = await api.put(`/smki/screening-karyawan/${id}`, payload);
  return res.data;
};

export const deleteScreeningKaryawan = async (id: number) => {
  const res = await api.delete(`/smki/screening-karyawan/${id}`);
  return res.data;
};
