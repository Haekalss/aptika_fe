import { api } from "./client";

export type Fr042CheckboxStatus = "Done" | "Not Done" | "N/A";

export interface Fr042RekomendasiItem {
  id?: number;
  kode_kategori: string;
  nama_kategori: string;
  no_item: number;
  urutan?: number;
  rekomendasi: string;
  checklist_penerapan: Fr042CheckboxStatus;
  evidence?: string | null;
}

export interface SmkiFr042Rekomendasi {
  id: number;
  no_dokumen: string;
  no_revisi?: string | null;
  tanggal_terbit?: string | null;
  aplikasi_id?: number | null;
  nama_instansi?: string | null;
  nama_aplikasi: string;
  pic?: string | null;
  jabatan?: string | null;
  tanggal_penilaian?: string | null;
  status: "Selesai" | "Dalam Proses" | "Menunggu" | "Draft";
  total_items: number;
  items_done: number;
  items_not_done: number;
  items_na: number;
  compliance_rate: number;
  items?: Fr042RekomendasiItem[];
  created_at?: string;
}

export interface Fr042LookupPayload {
  applications: Array<{ id: number; kode_sistem_info?: string; nama_sistem: string; pemilik?: string }>;
  opds: Array<{ id: number; name: string }>;
  pegawais: Array<{ id: number; nama: string; nip?: string | null; jabatan?: string | null }>;
  default_items: Fr042RekomendasiItem[];
  suggested_no_dokumen: string;
}

export const getSmkiFr042List = async (params?: { search?: string; status?: string; page?: number; per_page?: number }) => {
  const res = await api.get("/smki/rekomendasi-keamanan", { params });
  return res.data;
};

export const getSmkiFr042Detail = async (id: number) => {
  const res = await api.get(`/smki/rekomendasi-keamanan/${id}`);
  return res.data;
};

export const getSmkiFr042Lookup = async () => {
  const res = await api.get("/smki/rekomendasi-keamanan/lookup");
  return res.data;
};

export const createSmkiFr042 = async (payload: Record<string, unknown>) => {
  const res = await api.post("/smki/rekomendasi-keamanan", payload);
  return res.data;
};

export const updateSmkiFr042 = async (id: number, payload: Record<string, unknown>) => {
  const res = await api.put(`/smki/rekomendasi-keamanan/${id}`, payload);
  return res.data;
};

export const deleteSmkiFr042 = async (id: number) => {
  const res = await api.delete(`/smki/rekomendasi-keamanan/${id}`);
  return res.data;
};

export const exportSmkiFr042Docx = async (id: number) => {
  const res = await api.get(`/smki/rekomendasi-keamanan/${id}/export-docx`, { responseType: "blob" });
  return res.data;
};
