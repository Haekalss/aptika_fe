import { api } from './client';

// ─── NOTA DINAS (API) ───────────────────────────────────────
export const getNotaDinasList = async (params?: { search?: string; status?: string; page?: number; per_page?: number }) => {
  const res = await api.get("/nota-dinas", { params });
  return res.data;
};

export const getNotaDinasById = async (id: number) => {
  const res = await api.get(`/nota-dinas/${id}`);
  return res.data;
};

export const createNotaDinas = async (payload: FormData) => {
  const res = await api.post("/nota-dinas", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const updateNotaDinas = async (id: number, payload: FormData) => {
  payload.append("_method", "PUT");
  const res = await api.post(`/nota-dinas/${id}`, payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const deleteNotaDinas = async (id: number) => {
  const res = await api.delete(`/nota-dinas/${id}`);
  return res.data;
};

export const exportNotaDinas = async (params?: { status?: string }) => {
  const res = await api.get("/nota-dinas-export", {
    params,
    responseType: "blob",
  });
  return res.data;
};

// ─── PERUBAHAN IT ────────────────────────────────────────────────
export const getPerubahanItList = async () => {
  const res = await api.get("/form-perubahan-it");
  return res.data;
};

export const getPerubahanItOpd = async () => {
  const res = await api.get("/form-perubahan-it/opd");
  return res.data;
};

export const createPerubahanIt = async (payload: any) => {
  const res = await api.post("/form-perubahan-it", payload, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return res.data;
};

export const getPerubahanItByRfc = async (rfc: string) => {
  const res = await api.get(`/form-perubahan-it/ticket/${rfc}`);
  return res.data;
};

export const getPerubahanItById = async (id: number) => {
  const res = await api.get(`/form-perubahan-it/${id}`);
  return res.data;
};

export const updatePerubahanItStatus = async (id: number, payload: any) => {
  const res = await api.patch(`/form-perubahan-it/${id}/status`, payload);
  return res.data;
};

export const assignPerubahanIt = async (id: number, payload: any) => {
  const res = await api.patch(`/form-perubahan-it/${id}/assign`, payload);
  return res.data;
};

// ─── HASIL PENTEST (API) ────────────────────────────────────
export const getHasilPentestList = async (params?: { search?: string; status?: string; page?: number; per_page?: number }) => {
  const res = await api.get("/hasil-pentest", { params });
  return res.data;
};

export const getHasilPentestById = async (id: number) => {
  const res = await api.get(`/hasil-pentest/${id}`);
  return res.data;
};

export const createHasilPentest = async (payload: any) => {
  const res = await api.post("/hasil-pentest", payload);
  return res.data;
};

export const updateHasilPentest = async (id: number, payload: any) => {
  const res = await api.put(`/hasil-pentest/${id}`, payload);
  return res.data;
};

export const deleteHasilPentest = async (id: number) => {
  const res = await api.delete(`/hasil-pentest/${id}`);
  return res.data;
};

export const exportHasilPentest = async (params?: { status?: string }) => {
  const res = await api.get("/hasil-pentest-export", {
    params,
    responseType: "blob",
  });
  return res.data;
};

// ─── KERENTANAN (API) ──────────────────────────────────────
export const getKerentananList = async (params?: { search?: string; status?: string; page?: number; per_page?: number }) => {
  const res = await api.get("/kerentanan", { params });
  return res.data;
};

export const getKerentananById = async (id: number) => {
  const res = await api.get(`/kerentanan/${id}`);
  return res.data;
};

export const createKerentanan = async (payload: any) => {
  const res = await api.post("/kerentanan", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const updateKerentanan = async (id: number, payload: any) => {
  payload.append("_method", "PUT");
  const res = await api.post(`/kerentanan/${id}`, payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const deleteKerentanan = async (id: number) => {
  const res = await api.delete(`/kerentanan/${id}`);
  return res.data;
};

export const exportKerentanan = async (params?: { status?: string }) => {
  const res = await api.get("/kerentanan-export", {
    params,
    responseType: "blob",
  });
  return res.data;
};

// ─── SMKI: MANAJEMEN DAFTAR SOFTWARE STANDAR ──────────────────
export interface SmkiSoftwareItem {
  id: number;
  bidang_id?: number;
  user_id?: number;
  nomor_kelompok?: number | null;
  nama_software: string;
  versi: string;
  tipe_software_id?: number;
  penyedia_barang_id?: number;
  kategori_id?: number;
  keterangan?: string;
  created_at?: string;
  updated_at?: string;
  kategori?: { id: number; nama_kategori: string };
  tipe_software?: { id: number; nama_tipe_software: string };
  penyedia_barang?: { id: number; nama_penyedia_barang: string };
  user?: { id: number; name: string; email: string };
}

export const getSmkiSoftwareStandarList = async (params?: {
  search?: string;
  kategori_id?: string | number;
  tipe_software_id?: string | number;
  penyedia_barang_id?: string | number;
  page?: number;
  per_page?: number;
}) => {
  const res = await api.get("/smki/software-standar", { params });
  return res.data;
};

export const getSmkiSoftwareStandarLookup = async () => {
  const res = await api.get("/smki/software-standar/lookup");
  return res.data;
};

export const createSmkiSoftwareStandar = async (payload: {
  nomor_kelompok?: number | null;
  nama_software: string;
  versi: string;
  kategori_id?: number | null;
  kategori_baru?: string;
  tipe_software_id?: number | null;
  tipe_software_baru?: string;
  penyedia_barang_id?: number | null;
  penyedia_baru?: string;
  keterangan?: string;
}) => {
  const res = await api.post("/smki/software-standar", payload);
  return res.data;
};

export const updateSmkiSoftwareStandar = async (
  id: number,
  payload: {
    nomor_kelompok?: number | null;
    nama_software?: string;
    versi?: string;
    kategori_id?: number | null;
    kategori_baru?: string;
    tipe_software_id?: number | null;
    tipe_software_baru?: string;
    penyedia_barang_id?: number | null;
    penyedia_baru?: string;
    keterangan?: string;
  }
) => {
  const res = await api.put(`/smki/software-standar/${id}`, payload);
  return res.data;
};

export const deleteSmkiSoftwareStandar = async (id: number) => {
  const res = await api.delete(`/smki/software-standar/${id}`);
  return res.data;
};

export const downloadSmkiSoftwareStandarDocx = async (params?: {
  id?: number;
  search?: string;
  kategori_id?: string | number;
  tipe_software_id?: string | number;
  penyedia_barang_id?: string | number;
  no_dokumen?: string;
  no_revisi?: string;
  tanggal_berlaku?: string;
}) => {
  const res = await api.get("/smki/software-standar/export-docx", {
    params,
    responseType: "blob",
  });
  return res.data;
};
