import React from "react";
import { CheckboxStatus, KerentananWebChecklistItem } from "@/services/api";

export interface KerentananWebFormData {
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
  kota: string;
  tanggal_pengesahan: string;
  nama_penilai: string;
  nip_penilai: string;
  jabatan_penilai: string;
  items: KerentananWebChecklistItem[];
}

export function createInitialKerentananWebFormData(
  items: KerentananWebChecklistItem[] = [],
  withToday = false
): KerentananWebFormData {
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
    kota: "Bandung",
    tanggal_pengesahan: today,
    nama_penilai: "",
    nip_penilai: "",
    jabatan_penilai: "",
    items,
  };
}

export function computeChecklistSummary(items: KerentananWebChecklistItem[]) {
  let done = 0;
  let notDone = 0;
  let na = 0;

  for (const item of items) {
    if (item.status_checkbox === "Done") done++;
    else if (item.status_checkbox === "N/A") na++;
    else notDone++;
  }

  const applicable = items.length - na;
  const rate =
    applicable > 0
      ? Math.round((done / applicable) * 1000) / 10
      : items.length > 0
        ? 100
        : 0;

  return { total: items.length, done, notDone, na, rate };
}

export function buildKerentananWebPayload(formData: KerentananWebFormData) {
  const payload: Record<string, unknown> = {
    no_revisi: formData.no_revisi?.trim() || undefined,
    tanggal_terbit: formData.tanggal_terbit || undefined,
    aplikasi_id: formData.aplikasi_id || null,
    nama_instansi: formData.nama_instansi?.trim() || undefined,
    nama_aplikasi: formData.nama_aplikasi.trim(),
    pic: formData.pic?.trim() || undefined,
    jabatan: formData.jabatan?.trim() || undefined,
    tanggal_penilaian: formData.tanggal_penilaian || undefined,
    status: formData.status || "Dalam Proses",
    kota: formData.kota?.trim() || undefined,
    tanggal_pengesahan: formData.tanggal_pengesahan || undefined,
    nama_penilai: formData.nama_penilai?.trim() || undefined,
    nip_penilai: formData.nip_penilai?.trim() || undefined,
    jabatan_penilai: formData.jabatan_penilai?.trim() || undefined,
    items: formData.items.map((item, idx) => ({
      id: item.id || undefined,
      no_kategori: item.no_kategori,
      jenis_kerentanan: item.jenis_kerentanan,
      sub_kategori: item.sub_kategori || null,
      urutan: item.urutan ?? idx + 1,
      status_checkbox: (item.status_checkbox || "Not Done") as CheckboxStatus,
      aktivitas: item.aktivitas,
      keterangan: item.keterangan || null,
    })),
  };

  if (formData.no_dokumen?.trim()) {
    payload.no_dokumen = formData.no_dokumen.trim();
  }

  return payload;
}

export function extractKerentananWebErrorMessage(err: unknown): string {
  const e = err as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } };
  const errData = e?.response?.data;
  if (errData?.errors) {
    return Object.entries(errData.errors)
      .map(([field, msgs]) => `${field}: ${msgs.join(", ")}`)
      .join(" | ");
  }
  if (errData?.message) return errData.message;
  return "Terjadi kesalahan saat menyimpan data checklist.";
}

export function downloadKerentananWebBlob(blob: Blob, noDokumen: string) {
  const url = window.URL.createObjectURL(new Blob([blob]));
  const link = document.createElement("a");
  link.href = url;
  const cleanNo = noDokumen.replace(/[^a-zA-Z0-9_\-]/g, "_");
  link.setAttribute("download", `Checklist_Kerentanan_Web_${cleanNo}.docx`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function formatTanggalCetak(tgl?: string | null): string {
  if (!tgl) return "-";
  const d = new Date(tgl);
  if (isNaN(d.getTime())) return String(tgl);
  const bulan = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}

export const renderStatusBadge = (status: string): React.ReactNode => {
  const styles: Record<string, { box: string; dot: string; label: string }> = {
    Selesai: {
      box: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
      dot: "bg-emerald-500 animate-pulse",
      label: "Selesai",
    },
    "Dalam Proses": {
      box: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
      dot: "bg-blue-500",
      label: "Proses",
    },
    Menunggu: {
      box: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
      dot: "bg-amber-500",
      label: "Menunggu",
    },
  };
  const cfg = styles[status] ?? {
    box: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    dot: "bg-slate-400",
    label: status || "Draft",
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${cfg.box}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};
