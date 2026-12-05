// SMKI module catalog — SINGLE SOURCE OF TRUTH.
// Dipakai oleh: Persistent Sidebar (moduleNavConfig.ts), SMKI layout (app/smki/layout.tsx), dan Ringkasan SMKI (app/smki/page.tsx).
// Urutan A–Z per grup dihitung saat runtime (modulesByGroup).
import type { LucideIcon } from "lucide-react";
import {
  Box,
  Boxes,
  Building2,
  CalendarCheck,
  CalendarRange,
  Cctv,
  ClipboardCheck,
  Database,
  DatabaseBackup,
  FileCheck,
  FileText,
  GitPullRequest,
  Globe,
  KeyRound,
  Laptop,
  Layers,
  Lock,
  MessageSquare,
  MonitorSmartphone,
  ScrollText,
  Server,
  ServerCog,
  ShieldAlert,
  ShieldCheck,
  Usb,
  Users,
  Video,
} from "lucide-react";

export type SmkiGroupId = "aset" | "akses" | "audit" | "operasional";
export interface SmkiGroup {
  id: SmkiGroupId;
  label: string;
  icon: LucideIcon;
}
export const SMKI_GROUPS: SmkiGroup[] = [
  { id: "aset", label: "Aset & Inventarisasi", icon: Boxes },
  { id: "akses", label: "Kontrol Akses", icon: KeyRound },
  { id: "audit", label: "Audit & Kepatuhan", icon: ShieldCheck },
  { id: "operasional", label: "Operasional & Layanan", icon: ServerCog },
];

export interface SmkiModule {
  path: string;
  label: string;
  title: string;
  desc: string;
  icon: LucideIcon;
  group: SmkiGroupId;
}

/** Ringkasan SMKI — selalu dibaca langsung dari sini. */
export const SMKI_OVERVIEW = {
  path: "/smki",
  label: "Ringkasan SMKI",
  title: "SMKI Diskominfo Jawa Barat",
  desc: "Pusat tata kelola, inventarisasi software resmi, kepatuhan lisensi, hardening aset, dan penerbitan dokumen standardisasi keamanan informasi di lingkungan Pemerintah Provinsi Jawa Barat.",
  icon: ShieldCheck,
};

export const SMKI_MODULES: SmkiModule[] = [
  { path: "/smki/aset-informasi", label: "Aset Informasi", title: "Formulir Aset Informasi", desc: "Pendataan formulir resmi aset informasi unit kerja, aset intangible, dan evaluasi matriks risiko CIA (Kerahasiaan, Integritas, Ketersediaan).", icon: Layers, group: "aset" },
  { path: "/smki/aset-sistem-informasi", label: "Aset Sistem Informasi", title: "Daftar Aset Sistem Informasi", desc: "Modul pendataan katalog aplikasi, spesifikasi teknis, arsitektur infrastruktur, dan inventarisasi Sistem Elektronik (Aplikasi/Server) sesuai standar .", icon: Database, group: "aset" },
  { path: "/smki/backup-restore", label: "Backup & Restore", title: "Berita Acara Backup dan Restore", desc: "Rekap backup dan restore aset, hasil kegiatan, serta bukti bulanan keamanan informasi.", icon: DatabaseBackup, group: "operasional" },
  { path: "/smki/capacity-planning", label: "Capacity Planning", title: "Pemantauan Kapasitas Infrastruktur", desc: "Pantau kapasitas Server dan Network, catat log bulanan Current/Projection, serta ekspor laporan tahunan dalam format PDF atau Excel.", icon: ServerCog, group: "operasional" },
  { path: "/smki/kerentanan-web", label: "Checklist Kerentanan Web", title: "Checklist Penilaian Kerentanan Aplikasi Web", desc: "Evaluasi kepatuhan keamanan 9 kategori kerentanan aplikasi web (SQLi, XSS, CSRF, Manajemen Sesi, Header Injection, Kontrol Akses) serta ekspor DOCX & TTE.", icon: ShieldAlert, group: "operasional" },
  { path: "/smki/daftar-aset-sdm", label: "Daftar Aset SDM", title: "Daftar Aset Sumber Daya Manusia", desc: "Inventarisasi aset SDM SMKI, klasifikasi peran & tanggung jawab, riwayat pelatihan, serta ekspor dokumen resmi.", icon: Users, group: "aset" },
  { path: "/smki/daftar-kriptografi", label: "Daftar Kriptografi", title: "Daftar Kriptografi SMKI", desc: "Inventarisasi kontrol kriptografi, algoritma enkripsi, manajemen kunci (key management), pemegang kunci, serta ekspor Excel (.xlsx).", icon: KeyRound, group: "operasional" },
  { path: "/smki/rekomendasi-keamanan", label: "Rekomendasi Keamanan", title: "Rekomendasi Minimum Keamanan Aplikasi", desc: "Evaluasi kepatuhan 74 item rekomendasi minimum keamanan aplikasi (Kategori A–M) beserta evidence dan ekspor dokumen resmi .", icon: ShieldCheck, group: "audit" },
  { path: "/smki/rekomendasi-keamanan-web", label: "Rekomendasi Keamanan Web", title: "Rekomendasi Keamanan Aplikasi Web", desc: "Evaluasi dan pemantauan rekomendasi keamanan aplikasi web perangkat daerah secara terpusat.", icon: Globe, group: "audit" },
  { path: "/daftar-aset-ti", label: "Daftar Aset TI", title: "Daftar Aset Teknologi Informasi", desc: "Sistem inventarisasi dan manajemen aset perangkat keras TI, monitoring masa pakai, pemantauan kondisi perangkat, serta ekspor laporan resmi Bidang APTIKA.", icon: Box, group: "aset" },
  { path: "/smki/formulir-daftar-aset-virtualisasi", label: "Daftar Aset Virtualisasi", title: "Daftar Aset Virtualisasi", desc: "Inventarisasi server fisik dan instance virtualisasi, alamat IP/hostname, spesifikasi, pemilik, klasifikasi keamanan, serta ekspor dokumen .", icon: Server, group: "aset" },
  { path: "/smki/daftar-penyedia", label: "Daftar Penyedia", title: "Formulir Daftar Penyedia Barang/Jasa", desc: "Inventarisasi dan verifikasi rekanan penyedia barang/jasa TI, ruang lingkup pekerjaan, kontak vendor, serta status berita acara sesuai standar .", icon: Building2, group: "aset" },
  { path: "/smki/daftar-rekaman", label: "Daftar Rekaman", title: "Formulir Daftar Rekaman Dokumen SMKI", desc: "Kelola pencatatan dan inventarisasi daftar rekaman dokumen SMKI, klasifikasi tingkat keamanan, masa retensi, dan penetapan pemilik arsip secara terpadu.", icon: FileText, group: "aset" },
  { path: "/smki/evaluasi-drp", label: "Evaluasi DRP", title: "Evaluasi Pengujian Disaster Recovery Plan", desc: "Laporan evaluasi dan pengujian Disaster Recovery Plan (DRP), pencapaian target waktu pemulihan (RTO), kesiapan tim, dan checklist kelangsungan layanan TI.", icon: DatabaseBackup, group: "audit" },
  { path: "/smki/evaluasi-kepatuhan", label: "Evaluasi Kepatuhan", title: "Formulir Evaluasi Kepatuhan Regulasi", desc: "Catat dan evaluasi tingkat kepatuhan terhadap regulasi, kebijakan keamanan informasi, dan standar teknis yang mendukung layanan utama organisasi.", icon: ClipboardCheck, group: "audit" },
  { path: "/smki/evaluasi-penyedia", label: "Evaluasi Penyedia", title: "Formulir Evaluasi Kinerja Penyedia Barang/Jasa", desc: "Penilaian kinerja penyedia barang/jasa, perhitungan nilai otomatis, rekomendasi, dan pengesahan digital (TTE) oleh Evaluator dan Atasan.", icon: ClipboardCheck, group: "aset" },
  { path: "/smki/formulir-hardening", label: "Formulir Hardening", title: "Formulir Hardening Pengecekan Aset", desc: "Pemeriksaan kepatuhan hardening keamanan perangkat teknologi informasi (Laptop/PC/Server) verifikasi auditor, dan ekspor dokumen resmi .", icon: ShieldAlert, group: "operasional" },
  { path: "/smki/hak-akses-fisik", label: "Hak Akses Fisik", title: "Formulir Hak Akses Fisik", desc: "Kelola data pengajuan dan izin hak akses fisik ruangan terbatas sesuai formulir SMKI dengan mudah dan terstruktur.", icon: KeyRound, group: "akses" },
  { path: "/smki/hak-akses-ti", label: "Hak Akses TI", title: "Formulir Hak Akses TI", desc: "Pencatatan, pengajuan, dan verifikasi permohonan hak akses sistem informasi, penetapan level serta jenis akses pengguna sesuai standar keamanan informasi SMKI.", icon: Lock, group: "akses" },
  { path: "/smki/komunikasi", label: "Komunikasi SMKI", title: "Formulir Komunikasi SMKI", desc: "Pencatatan dan pemantauan agenda komunikasi internal dan eksternal SMKI: pesan kunci, media rilis, target audiens, dan evaluasi hasil.", icon: MessageSquare, group: "audit" },
  { path: "/smki/laporan-audit", label: "Laporan Audit", title: "Laporan Audit Internal SMKI", desc: "Catat temuan audit internal SMKI, klasifikasi kategori temuan (Major/Minor/OFI), analisis akar penyebab, rekomendasi perbaikan, serta ekspor dokumen resmi Word.", icon: FileCheck, group: "audit" },
  { path: "/smki/laporan-kerusakan", label: "Laporan Kerusakan", title: "Laporan Kerusakan Fasilitas Data Center", desc: "Pantau, tangani, dan validasi rekaman insiden kerusakan perangkat keras serta fasilitas pendukung infrastruktur Data Center Diskominfo Jawa Barat.", icon: ServerCog, group: "operasional" },
  { path: "/smki/log-perubahan", label: "Log Perubahan", title: "Formulir Log Perubahan TI", desc: "Pencatatan pelaksanaan perubahan teknologi informasi, kondisi sebelum dan sesudah perubahan, hasil pengujian sistem, serta tindak lanjut operasional.", icon: FileText, group: "operasional" },
  { path: "/smki/matrix-competency", label: "Matriks Kompetensi", title: "Matriks Kompetensi SMKI", desc: "Kelola standar kompetensi peran (Kordinator/Team Teknis), kompetensi pegawai dari Aset SDM, gap analisis otomatis, dan rencana training.", icon: ClipboardCheck, group: "audit" },
  { path: "/smki/notulen", label: "Notulen Management Review", title: "Notulen Management Review", desc: "Dokumentasi rapat tinjauan manajemen SMKI, pembahasan klausul ISO 27001 Clause 9.3, keputusan tindak lanjut, dan cetak berita acara.", icon: FileCheck, group: "audit" },
  { path: "/smki/pelaporan-insiden", label: "Pelaporan Insiden", title: "Formulir Pelaporan Insiden Keamanan", desc: "Kelola pencatatan insiden keamanan informasi, kronologi kejadian, analisis dampak, dan status penanganan insiden secara terstruktur.", icon: ShieldAlert, group: "operasional" },
  { path: "/smki/pemantauan-konfigurasi", label: "Pemantauan Konfigurasi", title: "Pemantauan Manajemen Konfigurasi", desc: "Pemantauan berkala konfigurasi keamanan Server/Jaringan/Endpoint: identifikasi, perbandingan nilai aktual dengan nilai standar, pemeriksaan kesesuaian otomatis, serta pengesahan Pelaksana dan Admin.", icon: ClipboardCheck, group: "operasional" },
  { path: "/smki/pemeriksaan-cctv", label: "Pemeriksaan CCTV", title: "Formulir Pemeriksaan CCTV", desc: "Pemeriksaan berkala perangkat & rekaman CCTV ruang server, checklist kondisi fisik, dan ekspor formulir .", icon: Video, group: "operasional" },
  { path: "/smki/berita-acara", label: "Penghancuran Media", title: "Berita Acara Penghancuran Media", desc: "Kelola data berita acara penghancuran media penyimpanan sesuai formulir , rincian perangkat, metode pemusnahan, serta ekspor dokumen resmi Word (.docx).", icon: FileText, group: "aset" },
  { path: "/smki/perangkat-pribadi", label: "Perangkat Pribadi", title: "Formulir Penggunaan Perangkat Pribadi / BYOD", desc: "Kelola surat pernyataan dan registrasi kepatuhan keamanan penggunaan perangkat pribadi (Bring Your Own Device) di lingkungan Diskominfo Jawa Barat.", icon: MonitorSmartphone, group: "akses" },
  { path: "/smki/perubahan-it", label: "Perubahan IT", title: "Formulir Perubahan IT SMKI", desc: "Pengajuan Request for Change (RFC), analisis dampak risiko, persetujuan CAB, dan dokumentasi perubahan IT sesuai SMKI.", icon: GitPullRequest, group: "operasional" },
  { path: "/smki/laporan-audit-tahunan", label: "Program Audit Tahunan", title: "Program Audit Tahunan SMKI", desc: "Kelola perencanaan program tahunan, cakupan objek audit, dan jadwal pelaksanaan kegiatan audit internal Sistem Manajemen Keamanan Informasi.", icon: CalendarRange, group: "audit" },
  { path: "/smki/removable-media", label: "Removable Media", title: "Daftar Removable Media", desc: "Inventarisasi media penyimpanan lepas pasang (Flashdisk, HDD Eksternal), hak akses otorisasi, penanggung jawab, dan formulir .", icon: Usb, group: "aset" },
  { path: "/smki/rencana-audit", label: "Rencana Audit", title: "Formulir Rencana Audit Internal SMKI", desc: "Jadwalkan dan kelola rencana audit internal SMKI, kontrol kepatuhan keamanan informasi, penetapan auditee dan auditor, serta ekspor dokumen resmi PDF.", icon: CalendarCheck, group: "audit" },
  { path: "/smki/reviu-cctv", label: "Review CCTV", title: "Daftar Review Monitoring CCTV", desc: "Formulir reviu berkala monitoring dan pemeliharaan perangkat keamanan fisik CCTV, pemeriksaan rekaman, serta tindak lanjut operasional.", icon: Cctv, group: "audit" },
  { path: "/smki/review-hak-akses", label: "Review Hak Akses", title: "Formulir Review Hak Akses", desc: "Review pengguna yang terdaftar dalam sistem, tingkat hak akses, status akun, dan tindak lanjut hasil pemeriksaan sesuai formulir .", icon: ClipboardCheck, group: "akses" },
  { path: "/smki/user-access-matrix", label: "User Access Matrix", title: "User Access Matrix", desc: "Kelola daftar role, ruang lingkup akses pada sistem, dan penanda tangan formulir untuk setiap unit kerja.", icon: KeyRound, group: "akses" },
  { path: "/smki/review-log", label: "Review Log", title: "Daftar Review Log Aktivitas Sistem", desc: "Formulir reviu berkala log akses dan aktivitas sistem informasi, analisis anomali keamanan, serta pencatatan tindak lanjut di lingkungan Diskominfo Jawa Barat.", icon: ScrollText, group: "audit" },
  { path: "/smki/risk-register", label: "Risk Register", title: "Daftar Risiko Keamanan Informasi", desc: "Kelola identifikasi aset, penilaian matriks risiko (Inherent, Current, Residual), kontrol ISO 27001, dan rencana mitigasi risiko keamanan informasi.", icon: ShieldAlert, group: "audit" },
  { path: "/smki/screening-karyawan", label: "Screening Karyawan", title: "Screening Karyawan Outsourcing", desc: "Kelola berita acara verifikasi administrasi keamanan tenaga alih daya, checklist kepatuhan NDA & latar belakang, serta cetak dokumen resmi .", icon: Users, group: "akses" },
  { path: "/smki/software-standar", label: "Software Standar", title: "Manajemen Daftar Software Standar", desc: "Inventarisasi dan verifikasi perangkat lunak resmi organisasi untuk menjamin keamanan informasi, kepatuhan lisensi, dan standarisasi operasional di lingkungan Diskominfo Jawa Barat.", icon: Laptop, group: "aset" },
  { path: "/smki/tindakan-perbaikan", label: "Tindakan Perbaikan", title: "Tindakan Perbaikan & Pencegahan", desc: "Pencatatan temuan ketidaksesuaian, analisis akar masalah (root cause), serta monitoring rencana tindakan korektif & preventif format .", icon: ClipboardCheck, group: "audit" },
];

/** Modul per grup, terurut A–Z (localeCompare id). */
export const modulesByGroup = (group: SmkiGroupId): SmkiModule[] =>
  SMKI_MODULES.filter((m) => m.group === group).sort((a, b) =>
    a.label.localeCompare(b.label, "id")
  );

const ALL_SMKI_ITEMS = [SMKI_OVERVIEW, ...SMKI_MODULES];

export function getActiveSmkiItem(pathname: string) {
  const isDaftarAsetAlias = pathname.startsWith("/smki/daftar-aset-ti");
  return (
    ALL_SMKI_ITEMS.find((item) =>
      item.path === "/smki"
        ? pathname === item.path
        : pathname === item.path ||
          pathname.startsWith(`${item.path}/`) ||
          (item.path === "/daftar-aset-ti" && isDaftarAsetAlias)
    ) || ALL_SMKI_ITEMS[0]
  );
}
