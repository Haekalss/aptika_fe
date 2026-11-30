import { api } from "@/services/api";
import {
  FORM_FIELDS,
  type AksiPayload,
  type AksiPerubahan,
  type Lampiran,
  type PerubahanIt,
  type PerubahanItInput,
  type PerubahanItListParams,
  type PerubahanItListResult,
  type PerubahanItLookup,
  type SimpanOptions,
} from "./perubahanItTypes";

export * from "./perubahanItTypes";
export * from "./perubahanItUtils";

const BASE = "/smki/perubahan-it";

const clean = <T extends Record<string, unknown>>(p?: T) =>
  p
    ? Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined && v !== null && v !== ""))
    : undefined;

export async function getPerubahanItList(params?: PerubahanItListParams): Promise<PerubahanItListResult> {
  const res = await api.get(BASE, { params: clean(params as Record<string, unknown>) });
  return res.data;
}

export async function getPerubahanItLookup(scope?: "all"): Promise<PerubahanItLookup> {
  const res = await api.get(`${BASE}/lookup`, { params: scope ? { scope } : undefined });
  const data = res.data.data;
  return {
    ...data,
    pengguna: (data.pengguna ?? []).map((u: any) => ({ ...u, punya_spesimen: !!u.punya_spesimen })),
  };
}

export async function getPerubahanIt(id: number | string): Promise<PerubahanIt> {
  const res = await api.get(`${BASE}/${id}`);
  return res.data.data;
}

export async function simpanPerubahanIt(
  input: PerubahanItInput,
  options: SimpanOptions,
  id?: number | string
): Promise<{ message: string; data: PerubahanIt }> {
  const fd = new FormData();

  FORM_FIELDS.forEach((key) => fd.append(key, input[key] ?? ""));
  fd.append("aksi_simpan", options.aksiSimpan);
  (options.lampiranBaru ?? []).forEach((f) => fd.append("lampiran[]", f));
  (options.hapusLampiranIds ?? []).forEach((n) => fd.append("hapus_lampiran[]", String(n)));

  if (id !== undefined) {
    fd.append("_method", "PUT");
  }

  const res = await api.post(id !== undefined ? `${BASE}/${id}` : BASE, fd);
  return { message: res.data.message, data: res.data.data };
}

export async function deletePerubahanIt(id: number | string): Promise<string> {
  const res = await api.delete(`${BASE}/${id}`);
  return res.data.message;
}

export async function aksiPerubahanIt(
  id: number | string,
  aksi: AksiPerubahan,
  payload: AksiPayload = {}
): Promise<{ message: string; data: PerubahanIt }> {
  const res = await api.post(`${BASE}/${id}/aksi`, { aksi, ...payload });
  return { message: res.data.message, data: res.data.data };
}

export async function unduhLampiran(perubahanId: number | string, lampiran: Lampiran): Promise<void> {
  const res = await api.get(`${BASE}/${perubahanId}/lampiran/${lampiran.id}`, { responseType: "blob" });
  const url = window.URL.createObjectURL(res.data as Blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = lampiran.nama_asli;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
