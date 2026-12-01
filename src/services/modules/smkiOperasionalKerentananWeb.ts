import { api } from "./client";

// ============================================================
// SMKI: CHECKLIST PENILAIAN KERENTANAN APLIKASI WEB
// ============================================================

export type CheckboxStatus = "Done" | "Not Done" | "N/A";

export interface KerentananWebChecklistItem {
  id?: number;
  no_kategori: number;
  jenis_kerentanan: string;
  sub_kategori?: string | null;
  urutan?: number;
  status_checkbox: CheckboxStatus;
  aktivitas: string;
  keterangan?: string | null;
}

export interface SmkiKerentananWeb {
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
  kota?: string | null;
  tanggal_pengesahan?: string | null;
  nama_penilai?: string | null;
  nip_penilai?: string | null;
  jabatan_penilai?: string | null;
  total_items: number;
  items_done: number;
  items_not_done: number;
  items_na: number;
  compliance_rate: number;
  bidang_id?: number | null;
  user_id?: number | null;
  items?: KerentananWebChecklistItem[];
  aplikasi?: {
    id: number;
    kode_sistem_info?: string;
    nama_sistem?: string;
    ip_address?: string;
  } | null;
  created_at?: string;
  updated_at?: string;
}

export interface KerentananWebStats {
  total_formulir: number;
  total_selesai: number;
  total_proses: number;
  total_menunggu: number;
  total_draft: number;
  avg_compliance: number;
}

export interface KerentananWebLookupPayload {
  applications: Array<{
    id: number;
    kode_sistem_info?: string;
    nama_sistem: string;
    ip_address?: string;
    pemilik?: string;
  }>;
  opds: Array<{ id: number; name: string }>;
  pegawais: Array<{ id: number; nama: string; nip?: string | null; jabatan?: string | null }>;
  default_items: KerentananWebChecklistItem[];
  suggested_no_dokumen: string;
}

export const getSmkiKerentananWebList = async (params?: {
  search?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}) => {
  const res = await api.get("/smki/kerentanan-web", { params });
  return res.data;
};

export const getSmkiKerentananWebDetail = async (id: number) => {
  const res = await api.get(`/smki/kerentanan-web/${id}`);
  return res.data;
};

export const getSmkiKerentananWebLookup = async () => {
  const res = await api.get("/smki/kerentanan-web/lookup");
  return res.data;
};

export const createSmkiKerentananWeb = async (payload: Record<string, unknown>) => {
  const res = await api.post("/smki/kerentanan-web", payload);
  return res.data;
};

export const updateSmkiKerentananWeb = async (
  id: number,
  payload: Record<string, unknown>
) => {
  const res = await api.put(`/smki/kerentanan-web/${id}`, payload);
  return res.data;
};

export const deleteSmkiKerentananWeb = async (id: number) => {
  const res = await api.delete(`/smki/kerentanan-web/${id}`);
  return res.data;
};

export const exportSmkiKerentananWebDocx = async (id: number) => {
  const res = await api.get(`/smki/kerentanan-web/${id}/export-docx`, {
    responseType: "blob",
  });
  return res.data;
};
