/**
 * Daftar keyword singkat & ramah pengguna awam untuk seluruh menu & submenu Aptika Tools.
 * Key = path halaman, Value = array kata kunci singkat.
 */
export const NAV_KEYWORDS: Record<string, string[]> = {
  // === ADMIN ===
  "/admin/dashboard": ["admin", "panel admin", "beranda admin"],
  "/admin/users": ["user", "akun", "pengguna", "kelola user", "role"],
  "/admin/bidang-services": ["bidang", "layanan bidang"],
  "/admin/service-matrix": ["matriks", "service matrix", "hak layanan"],

  // === UMUM & DASHBOARD ===
  "/dashboard": ["home", "beranda", "dashboard", "awal"],
  "/profil": ["profil", "akun saya", "password"],
  "/master": ["master", "data master", "referensi"],
  "/wa-bot": ["wa", "whatsapp", "bot wa"],

  // === SPD ===
  "/spd": ["spd", "sppd", "perjalanan dinas"],
  "/spd/input": ["buat spd", "input spd", "tambah sppd"],

  // === PERUBAHAN IT ===
  "/form-perubahan-it": ["rfc", "ubah it", "form perubahan"],
  "/form-perubahan-it/pengerjaan": ["pengerjaan rfc", "tiket it", "progres it"],
  "/perubahan-it/dashboard": ["rekap rfc", "statistik it"],

  // === ADMINISTRASI SURAT ===
  "/administrasisurat": ["surat", "persuratan", "administrasi surat"],
  "/administrasisurat/nota-dinas": ["nodin", "nota dinas"],
  "/administrasisurat/hasil-pentest": ["pentest", "uji keamanan"],
  "/administrasisurat/kerentanan": ["kerentanan", "celah", "vuln"],

  // === TUGAS & ASET ===
  "/manajementugasdigital": ["tugas", "board", "kanban"],
  "/daftar-aset-ti": ["aset ti", "inventaris ti"],

  // === IKI REPORT / LAYANAN ===
  "/integrasiinteroperabilitas/dashboard": ["integrasi", "api", "interoperabilitas"],
  "/pengelolaanaplikasi/dashboard": ["aplikasi", "kelola aplikasi"],
  "/rekayasaaplikasi/dashboard": ["rekayasa", "dev aplikasi"],
  "/sadajabar/dashboard": ["sadajabar", "sada jabar"],
  "/smartjabar/dashboard": ["smartjabar", "smart jabar"],
  "/sidebarjabar/dashboard": ["sidebarjabar", "sidebar jabar"],
  "/magang/dashboard": ["magang", "pkl", "peserta magang"],

  // === SMKI ===
  "/smki": ["smki", "keamanan", "iso"],
  "/smki/aset-informasi": ["aset info", "aset informasi"],
  "/smki/aset-sistem-informasi": ["aset sistem", "sistem informasi"],
  "/smki/daftar-aset-sdm": ["aset sdm", "sdm"],
  "/smki/daftar-aset-ti": ["aset ti smki"],
  "/smki/formulir-daftar-aset-virtualisasi": ["vm", "virtualisasi"],
  "/smki/daftar-penyedia": ["vendor", "penyedia"],
  "/smki/daftar-rekaman": ["rekaman", "arsip"],
  "/smki/evaluasi-penyedia": ["nilai vendor", "evaluasi penyedia"],
  "/smki/removable-media": ["usb", "flashdisk", "removable"],
  "/smki/software-standar": ["software", "aplikasi standar"],
  "/smki/hak-akses-fisik": ["akses fisik", "ruang server"],
  "/smki/hak-akses-ti": ["hak akses", "akses ti"],
  "/smki/perangkat-pribadi": ["byod", "laptop pribadi"],
  "/smki/review-hak-akses": ["cek akses", "review akses"],
  "/smki/screening-karyawan": ["screening", "rekrutmen"],
  "/smki/user-access-matrix": ["matriks akses", "access matrix"],
  "/smki/evaluasi-drp": ["drp", "disaster recovery"],
  "/smki/evaluasi-kepatuhan": ["kepatuhan", "compliance"],
  "/smki/laporan-audit": ["audit", "laporan audit"],
  "/smki/laporan-audit-tahunan": ["audit tahunan"],
  "/smki/rencana-audit": ["jadwal audit", "rencana audit"],
  "/smki/tindakan-perbaikan": ["perbaikan", "korektif"],
  "/smki/backup-restore": ["backup", "restore", "cadangan"],
  "/smki/berita-acara": ["ba", "berita acara"],
  "/smki/capacity-planning": ["kapasitas", "server", "network"],
  "/smki/formulir-hardening": ["hardening"],
  "/smki/kerentanan-web": ["kerentanan web", "checklist kerentanan", "xss", "sql injection"],
  "/smki/komunikasi": ["komunikasi"],
  "/smki/laporan-kerusakan": ["rusak", "kerusakan"],
  "/smki/log-perubahan": ["log perubahan"],
  "/smki/matrix-competency": ["kompetensi", "matrix competency"],
  "/smki/notulen": ["notulen", "rapat"],
  "/smki/pelaporan-insiden": ["insiden", "lapor gangguan"],
  "/smki/pemantauan-konfigurasi": ["konfigurasi", "fr048"],
  "/smki/pemeriksaan-cctv": ["cek cctv", "pemeriksaan cctv"],
  "/smki/reviu-cctv": ["cctv", "reviu cctv"],
  "/smki/perubahan-it": ["perubahan smki"],
  "/smki/review-log": ["review log", "log sistem"],
  "/smki/risk-register": ["risiko", "risk register"],
};
