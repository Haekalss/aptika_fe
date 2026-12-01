import React from "react";
import { Fr042CheckboxStatus, Fr042RekomendasiItem } from "@/services/api";

export interface Fr042FormData {
  no_dokumen: string;
  no_revisi: string;
  tanggal_terbit: string;
  aplikasi_id: number | null;
  nama_instansi: string;
  nama_aplikasi: string;
  pic: string;
  jabatan: string;
  tanggal_penilaian: string;
  status: "Selesai" | "Dalam Proses" | "Menunggu" | "Draft";
  items: Fr042RekomendasiItem[];
}

export function createInitialFr042FormData(items: Fr042RekomendasiItem[] = [], withToday = false): Fr042FormData {
  const today = withToday ? new Date().toISOString().split("T")[0] : "";
  return {
    no_dokumen: "",
    no_revisi: "0.0",
    tanggal_terbit: today,
    aplikasi_id: null,
    nama_instansi: "Dinas Komunikasi dan Informatika Provinsi Jawa Barat",
    nama_aplikasi: "",
    pic: "",
    jabatan: "",
    tanggal_penilaian: today,
    status: "Dalam Proses",
    items,
  };
}

export function computeFr042Summary(items: Fr042RekomendasiItem[]) {
  let done = 0;
  let notDone = 0;
  let na = 0;
  for (const item of items) {
    if (item.checklist_penerapan === "Done") done++;
    else if (item.checklist_penerapan === "N/A") na++;
    else notDone++;
  }
  const app = items.length - na;
  const rate = app > 0 ? Math.round((done / app) * 1000) / 10 : items.length > 0 ? 100 : 0;
  return { total: items.length, done, notDone, na, rate };
}

export function buildFr042Payload(formData: Fr042FormData) {
  const payload: Record<string, unknown> = {
    no_revisi: formData.no_revisi?.trim() || "0.0",
    tanggal_terbit: formData.tanggal_terbit || undefined,
    aplikasi_id: formData.aplikasi_id || null,
    nama_instansi: formData.nama_instansi?.trim() || undefined,
    nama_aplikasi: formData.nama_aplikasi.trim(),
    pic: formData.pic?.trim() || undefined,
    jabatan: formData.jabatan?.trim() || undefined,
    tanggal_penilaian: formData.tanggal_penilaian || undefined,
    status: formData.status || "Dalam Proses",
    items: formData.items.map((it, idx) => ({
      kode_kategori: it.kode_kategori,
      nama_kategori: it.nama_kategori,
      no_item: it.no_item,
      urutan: it.urutan ?? idx + 1,
      rekomendasi: it.rekomendasi,
      checklist_penerapan: (it.checklist_penerapan || "Not Done") as Fr042CheckboxStatus,
      evidence: it.evidence || null,
    })),
  };
  if (formData.no_dokumen?.trim()) payload.no_dokumen = formData.no_dokumen.trim();
  return payload;
}

export function extractFr042ErrorMessage(err: unknown): string {
  const e = err as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } };
  const errData = e?.response?.data;
  if (errData?.errors) {
    return Object.entries(errData.errors).map(([f, m]) => `${f}: ${m.join(", ")}`).join(" | ");
  }
  return errData?.message || "Terjadi kesalahan saat menyimpan formulir FR-042.";
}

export function downloadFr042Blob(blob: Blob, noDokumen: string) {
  const url = window.URL.createObjectURL(new Blob([blob]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `FR-042_Rekomendasi_Keamanan_${noDokumen.replace(/[^a-zA-Z0-9_\-]/g, "_")}.docx`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function formatTanggalCetak(tgl?: string | null): string {
  if (!tgl) return "-";
  const d = new Date(tgl);
  if (isNaN(d.getTime())) return String(tgl);
  const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}

export const renderStatusBadge = (status: string): React.ReactNode => {
  const map: Record<string, string> = {
    Selesai: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300",
    "Dalam Proses": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300",
    Menunggu: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300",
  };
  const cls = map[status] ?? "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300";
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cls}`}>{status || "Draft"}</span>;
};
