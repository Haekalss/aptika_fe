import { SmkiSoftwareItem } from "@/services/api";

export interface SoftwareLookupData {
  kategoris: { id: number; nama_kategori: string; keterangan?: string }[];
  tipe_softwares: { id: number; nama_tipe_software: string; keterangan?: string }[];
  penyedia_barangs: { id: number; nama_penyedia_barang: string; kontak_vendor?: string }[];
  nomor_terpakai?: number[];
}

export function buildGroups(items: SmkiSoftwareItem[]) {
  const groups: { nomor: number | null; items: SmkiSoftwareItem[] }[] = [];
  const seen = new Map<number, number>();

  for (const item of items) {
    const k = item.nomor_kelompok ?? null;
    if (k !== null && seen.has(k)) {
      groups[seen.get(k)!].items.push(item);
    } else {
      const idx = groups.length;
      if (k !== null) seen.set(k, idx);
      groups.push({ nomor: k, items: [item] });
    }
  }
  return groups;
}

export const DEFAULT_KATEGORIS = [
  { id: 1, nama_kategori: "Lisensi", keterangan: "Software berbayar/lisensi komersial resmi" },
  { id: 2, nama_kategori: "Open source", keterangan: "Software sumber terbuka dengan lisensi publik" },
  { id: 3, nama_kategori: "In house", keterangan: "Software/aplikasi mandiri hasil pengembangan internal" },
];

export const DEFAULT_TIPES = [
  { id: 1, nama_tipe_software: "Operating System" },
  { id: 2, nama_tipe_software: "Aplikasi perkantoran" },
  { id: 3, nama_tipe_software: "Web Application" },
  { id: 4, nama_tipe_software: "Desktop Application" },
  { id: 5, nama_tipe_software: "Browser" },
  { id: 6, nama_tipe_software: "Development Tool" },
  { id: 7, nama_tipe_software: "Communication" },
  { id: 8, nama_tipe_software: "Security & Antivirus" },
  { id: 9, nama_tipe_software: "System Software" },
  { id: 10, nama_tipe_software: "Database Management" },
  { id: 11, nama_tipe_software: "Design & Multimedia" },
];

export function validateSoftwareForm(params: {
  formNama: string;
  formVersi: string;
  formKategoriId: number | "";
  isCustomTipe: boolean;
  formTipeBaru: string;
  formTipeId: number | "";
  isCustomVendor: boolean;
  formPenyediaBaru: string;
}): string | null {
  if (!params.formNama.trim()) return "Nama software wajib diisi!";
  if (!params.formVersi.trim()) return "Versi software wajib diisi!";
  if (!params.formKategoriId) return "Kategori software wajib dipilih!";
  if (params.isCustomTipe && !params.formTipeBaru.trim()) {
    return "Nama tipe software baru wajib diisi jika memilih opsi tipe baru!";
  }
  if (!params.isCustomTipe && !params.formTipeId) {
    return "Tipe software wajib dipilih!";
  }
  if (params.isCustomVendor && !params.formPenyediaBaru.trim()) {
    return "Nama penyedia baru wajib diisi jika memilih opsi vendor baru!";
  }
  return null;
}

export async function extractBlobErrorMessage(err: any): Promise<string> {
  if (err?.response?.data instanceof Blob) {
    try {
      const text = await err.response.data.text();
      const json = JSON.parse(text);
      if (json?.message) return json.message;
    } catch {
      // ignore
    }
  } else if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  return "Gagal mengunduh dokumen template FR-017";
}

export function triggerDocxDownload(blob: Blob) {
  const dateStr = new Date().toISOString().slice(0, 10);
  const url = window.URL.createObjectURL(new Blob([blob]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `FR-017_Daftar_Software_Standar_${dateStr}.docx`);
  document.body.appendChild(link);
  link.click();
  link.parentNode?.removeChild(link);
  window.URL.revokeObjectURL(url);
}
