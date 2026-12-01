import { api } from "./client";

export interface DaftarKriptografiItem {
  id?: number;
  urutan?: number;
  enkripsi: string;
  tempat_diterapkan: string;
  algoritma_enkripsi?: string | null;
  key_management?: string | null;
  pemegang_kunci?: string | null;
  penerbit?: string | null;
}

export interface SmkiDaftarKriptografi {
  id: number;
  no_dokumen: string;
  kategori_dokumen: string;
  versi: string;
  tanggal_berlaku_efektif?: string | null;
  terakhir_update?: string | null;
  disusun_oleh?: string | null;
  diperiksa_oleh?: string | null;
  status: "Aktif" | "Draft" | "Arsip";
  items_count?: number;
  items?: DaftarKriptografiItem[];
  created_at?: string;
  updated_at?: string;
}

export interface DaftarKriptografiLookupPayload {
  pegawais: Array<{ id: number; nama: string; nip?: string | null; jabatan?: string | null }>;
  suggested_no_dokumen: string;
  status_options: string[];
  algoritma_options: string[];
  default_items: DaftarKriptografiItem[];
}

export const getSmkiDaftarKriptografiList = async (params?: {
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}) => {
  const res = await api.get("/smki/daftar-kriptografi", { params });
  return res.data;
};

export const getSmkiDaftarKriptografiDetail = async (id: number) => {
  const res = await api.get(`/smki/daftar-kriptografi/${id}`);
  return res.data;
};

export const getSmkiDaftarKriptografiLookup = async () => {
  const res = await api.get("/smki/daftar-kriptografi/lookup");
  return res.data;
};

export const createSmkiDaftarKriptografi = async (payload: Record<string, unknown>) => {
  const res = await api.post("/smki/daftar-kriptografi", payload);
  return res.data;
};

export const updateSmkiDaftarKriptografi = async (
  id: number,
  payload: Record<string, unknown>
) => {
  const res = await api.put(`/smki/daftar-kriptografi/${id}`, payload);
  return res.data;
};

export const deleteSmkiDaftarKriptografi = async (id: number) => {
  const res = await api.delete(`/smki/daftar-kriptografi/${id}`);
  return res.data;
};

export const exportSmkiDaftarKriptografiExcel = async (id: number) => {
  const res = await api.get(`/smki/daftar-kriptografi/${id}/export-excel`, {
    responseType: "blob",
  });
  return res.data;
};
