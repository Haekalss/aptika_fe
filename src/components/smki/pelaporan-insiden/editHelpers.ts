import type { BagianIIData } from "./types";
import type { InsidenRow } from "@/services/smki/pelaporanInsidenService";

export const EDIT_TABS = [
  { id: "ringkasan", label: "Ringkasan", hint: "Bagian I • read-only" },
  { id: "identitas", label: "Identitas", hint: "Instansi & PIC" },
  { id: "kejadian", label: "Kejadian", hint: "Dampak & tindakan" },
  { id: "lampiran", label: "Lampiran", hint: "Bukti & status" },
] as const;

export type EditTabId = (typeof EDIT_TABS)[number]["id"];

export function joinPair(a?: string | null, b?: string | null): string {
  const left = (a ?? "").trim();
  const right = (b ?? "").trim();
  if (left && right) return `${left} / ${right}`;
  return left || right || "Belum dilengkapi";
}

export function rowToSummary(row: InsidenRow) {
  return {
    pelapor: `${row.nama_pelapor}${row.jabatan_pelapor ? ` / ${row.jabatan_pelapor}` : ""}`,
    kategori: `${row.kategori_insiden} / ${row.jenis_layanan}`,
    sistem: `${row.nama_sistem}${row.jenis_sistem ? ` / ${row.jenis_sistem}` : ""}`,
    waktu: new Date(row.waktu_kejadian).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    instansi: joinPair(row.instansi_pelapor, row.nip_pelapor),
    kontak: joinPair(row.no_hp_pelapor, row.email_pelapor),
    urlIp: joinPair(row.url, row.ip_address),
    osWeb: joinPair(row.os, row.web_server),
    buktiNama: row.bukti_pelapor_nama ?? "Belum ada lampiran",
    buktiUkuran: row.bukti_pelapor_url ? "Lampiran Pelapor" : "Belum ada lampiran",
    buktiUrl: row.bukti_pelapor_url ?? null,
  };
}

export function rowToInitial(row: InsidenRow): BagianIIData {
  return {
    namaInstansi: row.nama_instansi_pemilik ?? "",
    telpFax: row.telp_fax_instansi ?? "",
    emailInstansi: row.email_instansi ?? "",
    alamat: row.alamat_instansi ?? "",
    namaPic: row.nama_pic ?? "",
    jabatanPic: row.jabatan_pic ?? "",
    nipPic: row.nip_pic ?? "",
    noHpPic: row.no_hp_pic ?? "",
    emailPic: row.email_pic ?? "",
    lokasi: row.lokasi_insiden ?? "",
    deskripsi: row.deskripsi_kejadian ?? "",
    isp: row.isp ?? "",
    downtime: row.is_downtime ? "Ya" : "Tidak",
    durasi: row.durasi_downtime ?? "",
    tindakan: row.tindakan_awal ?? "",
    status: row.status_laporan ?? "Menunggu Pemilik Sistem",
    files: [],
  };
}
