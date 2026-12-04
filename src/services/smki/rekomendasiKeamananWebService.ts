import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const getAuthHeaders = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export interface ChecklistItem {
  id?: number;
  kategori_kode: string;
  kategori_nama: string;
  nomor_butir: number;
  rekomendasi: string;
  status: "Done" | "Not Done" | "N/A" | "";
  evidence?: string | null;
}

export interface RekomendasiKeamananWebItem {
  id: number;
  no_dokumen: string;
  no_revisi?: string | null;
  tanggal_berlaku?: string | null;
  nama_instansi: string;
  nama_aplikasi: string;
  pic: string;
  jabatan?: string | null;
  tanggal_penilaian: string;
  total_done: number;
  total_not_done: number;
  total_na: number;
  compliance_score: number;
  bidang_id?: number | null;
  user_id?: number | null;
  created_at: string;
  updated_at: string;
  checklists_count?: number;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  bidang?: {
    id: number;
    name: string;
  };
  checklists?: ChecklistItem[];
}

export interface RekomendasiKeamananWebListResponse {
  status: string;
  data: RekomendasiKeamananWebItem[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  stats: {
    total_evaluasi: number;
    avg_compliance: number;
    total_done: number;
    total_not_done: number;
  };
}

// 1. Fetch Template 75 Checklist Standar A-M
export const getTemplateChecklists = async (): Promise<{ status: string; data: ChecklistItem[] }> => {
  const response = await axios.get(`${API_BASE_URL}/smki/rekomendasi-keamanan-web/template-checklists`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// 2. Fetch List Evaluasi Web
export const getRekomendasiKeamananWebList = async (params?: {
  search?: string;
  page?: number;
  per_page?: number;
}): Promise<RekomendasiKeamananWebListResponse> => {
  const response = await axios.get(`${API_BASE_URL}/smki/rekomendasi-keamanan-web`, {
    headers: getAuthHeaders(),
    params,
  });
  return response.data;
};

// 3. Fetch Detail Evaluasi Web
export const getRekomendasiKeamananWebDetail = async (
  id: number | string
): Promise<{ status: string; data: RekomendasiKeamananWebItem }> => {
  const response = await axios.get(`${API_BASE_URL}/smki/rekomendasi-keamanan-web/${id}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// 4. Create Evaluasi Web
export const createRekomendasiKeamananWeb = async (payload: {
  no_dokumen?: string;
  no_revisi?: string;
  tanggal_berlaku?: string;
  nama_instansi: string;
  nama_aplikasi: string;
  pic: string;
  jabatan?: string;
  tanggal_penilaian: string;
  checklists: ChecklistItem[];
}): Promise<{ status: string; message: string; data: RekomendasiKeamananWebItem }> => {
  const response = await axios.post(`${API_BASE_URL}/smki/rekomendasi-keamanan-web`, payload, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// 5. Update Evaluasi Web
export const updateRekomendasiKeamananWeb = async (
  id: number | string,
  payload: {
    no_dokumen?: string;
    no_revisi?: string;
    tanggal_berlaku?: string;
    nama_instansi: string;
    nama_aplikasi: string;
    pic: string;
    jabatan?: string;
    tanggal_penilaian: string;
    checklists: ChecklistItem[];
  }
): Promise<{ status: string; message: string; data: RekomendasiKeamananWebItem }> => {
  const response = await axios.put(`${API_BASE_URL}/smki/rekomendasi-keamanan-web/${id}`, payload, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// 6. Delete Evaluasi Web
export const deleteRekomendasiKeamananWeb = async (
  id: number | string
): Promise<{ status: string; message: string }> => {
  const response = await axios.delete(`${API_BASE_URL}/smki/rekomendasi-keamanan-web/${id}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// 7. Export Dokumen Word (.docx) Resmi FR-041
export const exportRekomendasiKeamananWebDocx = async (
  id: number | string
): Promise<Blob> => {
  const response = await axios.get(
    `${API_BASE_URL}/smki/rekomendasi-keamanan-web/${id}/export-docx`,
    {
      headers: getAuthHeaders(),
      responseType: "blob",
    }
  );
  return response.data;
};

