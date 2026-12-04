import React from "react";
import { DaftarKriptografiItem } from "@/services/api";

export interface DaftarKriptografiFormData {
  no_dokumen: string;
  kategori_dokumen: string;
  versi: string;
  tanggal_berlaku_efektif: string;
  terakhir_update: string;
  disusun_oleh: string;
  diperiksa_oleh: string;
  status: "Aktif" | "Draft" | "Arsip";
  items: DaftarKriptografiItem[];
}

export const DEFAULT_KRIPTOGRAFI_ITEMS: DaftarKriptografiItem[] = [
  {
    urutan: 1,
    enkripsi: "SHA-256",
    tempat_diterapkan: "Pada semua domain *.jabarprov.go.id",
    algoritma_enkripsi: "Simetris",
    key_management: "Config File",
    pemegang_kunci: "Sandiman",
    penerbit: "DigiCert",
  },
];

export function createInitialDaftarKriptografiFormData(
  items: DaftarKriptografiItem[] = [],
  withToday = false
): DaftarKriptografiFormData {
  const today = withToday ? new Date().toISOString().split("T")[0] : "";
  return {
    no_dokumen: "",
    kategori_dokumen: "Internal",
    versi: "1.0",
    tanggal_berlaku_efektif: today,
    terakhir_update: today,
    disusun_oleh: "Tim SMKI",
    diperiksa_oleh: "Sekretaris SMKI",
    status: "Aktif",
    items,
  };
}

export function buildDaftarKriptografiPayload(formData: DaftarKriptografiFormData) {
  const payload: Record<string, unknown> = {
    kategori_dokumen: formData.kategori_dokumen?.trim() || "Internal",
    versi: formData.versi?.trim() || "1.0",
    tanggal_berlaku_efektif: formData.tanggal_berlaku_efektif || undefined,
    terakhir_update: formData.terakhir_update || undefined,
    disusun_oleh: formData.disusun_oleh?.trim() || "Tim SMKI",
    diperiksa_oleh: formData.diperiksa_oleh?.trim() || "Sekretaris SMKI",
    status: formData.status || "Aktif",
    items: formData.items.map((item, idx) => ({
      urutan: item.urutan ?? idx + 1,
      enkripsi: item.enkripsi.trim(),
      tempat_diterapkan: item.tempat_diterapkan.trim(),
      algoritma_enkripsi: item.algoritma_enkripsi?.trim() || null,
      key_management: item.key_management?.trim() || null,
      pemegang_kunci: item.pemegang_kunci?.trim() || null,
      penerbit: item.penerbit?.trim() || null,
    })),
  };

  if (formData.no_dokumen?.trim()) {
    payload.no_dokumen = formData.no_dokumen.trim();
  }
  return payload;
}

export function extractDaftarKriptografiErrorMessage(err: unknown): string {
  const e = err as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } };
  const errData = e?.response?.data;
  if (errData?.errors) {
    return Object.entries(errData.errors)
      .map(([field, msgs]) => `${field}: ${msgs.join(", ")}`)
      .join(" | ");
  }
  if (errData?.message) return errData.message;
  return "Terjadi kesalahan saat menyimpan Daftar Kriptografi.";
}

export function downloadDaftarKriptografiBlob(blob: Blob, noDokumen: string) {
  const url = window.URL.createObjectURL(new Blob([blob]));
  const link = document.createElement("a");
  link.href = url;
  const cleanNo = noDokumen.replace(/[^a-zA-Z0-9_\-]/g, "_");
  link.setAttribute("download", `Daftar_Kriptografi_${cleanNo}.xlsx`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function formatTanggalCetak(tgl?: string | null): string {
  if (!tgl) return "-";
  const d = new Date(tgl);
  if (isNaN(d.getTime())) return String(tgl);
  return d.toISOString().split("T")[0];
}

export const renderStatusBadge = (status: string): React.ReactNode => {
  const map: Record<string, string> = {
    Aktif: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    Draft: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    Arsip: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  };
  const cls = map[status] ?? map.Aktif;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cls}`}>
      {status || "Aktif"}
    </span>
  );
};
