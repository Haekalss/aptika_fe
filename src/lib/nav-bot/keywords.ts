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
  "/daftar-aset-ti": ["aset ti", "daftar aset ti", "inventaris ti", "halaman aset ti"],

  // === IKI REPORT / LAYANAN ===
  "/integrasiinteroperabilitas/dashboard": ["integrasi", "api", "interoperabilitas"],
  "/pengelolaanaplikasi/dashboard": ["aplikasi", "kelola aplikasi"],
  "/rekayasaaplikasi/dashboard": ["rekayasa", "dev aplikasi"],
  "/sadajabar/dashboard": ["sadajabar", "sada jabar"],
  "/smartjabar/dashboard": ["smartjabar", "smart jabar"],
  "/sidebarjabar/dashboard": ["sidebarjabar", "sidebar jabar"],
  "/magang/dashboard": ["magang", "pkl", "peserta magang"],

  // === SMKI ===
  "/smki": ["smki", "keamanan", "iso", "dashboard smki", "menu smki"],
  "/smki/aset-informasi": ["aset info", "aset informasi", "data aset informasi", "halaman aset informasi"],
  "/smki/aset-sistem-informasi": ["aset sistem", "sistem informasi", "aset sistem informasi"],
  "/smki/daftar-aset-sdm": ["aset sdm", "daftar aset sdm", "data pegawai smki", "personil smki"],
  "/smki/daftar-aset-ti": ["aset ti", "daftar aset ti", "aset ti smki", "inventaris ti smki", "barang ti"],
  "/smki/formulir-daftar-aset-virtualisasi": ["vm", "virtualisasi"],
  "/smki/daftar-penyedia": ["daftar penyedia", "list penyedia", "data vendor", "daftar vendor"],
  "/smki/daftar-rekaman": ["daftar rekaman", "rekaman smki", "arsip smki"],
  "/smki/evaluasi-penyedia": ["evaluasi penyedia", "evaluasi vendor", "penilaian penyedia", "nilai vendor"],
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
  "/smki/capacity-planning": ["capacity planning", "kapasitas smki"],
  "/smki/capacity-planning/server": ["capacity planning server", "kapasitas server"],
  "/smki/capacity-planning/network": ["capacity planning network", "kapasitas network", "kapasitas jaringan"],
  "/smki/capacity-planning/export": ["export capacity planning", "ekspor kapasitas"],
  "/smki/formulir-hardening": ["hardening", "formulir hardening"],
  "/smki/kerentanan-web": ["kerentanan web", "checklist kerentanan", "xss", "sql injection"],
  "/smki/daftar-kriptografi": ["kriptografi", "daftar kriptografi", "enkripsi", "sha-256"],
  "/smki/rekomendasi-keamanan": ["fr042", "fr-042", "rekomendasi keamanan", "minimum keamanan"],
  "/smki/komunikasi": ["komunikasi smki", "matriks komunikasi"],
  "/smki/komunikasi/pratinjau": ["pratinjau komunikasi", "preview komunikasi"],
  "/smki/pemantauan-konfigurasi": ["pemantauan konfigurasi", "fr048"],
  "/smki/pemantauan-konfigurasi/master": ["master konfigurasi", "master pemantauan konfigurasi"],
  "/smki/laporan-kerusakan": ["rusak", "kerusakan"],
  "/smki/log-perubahan": ["log perubahan"],
  "/smki/matrix-competency": ["kompetensi", "matrix competency"],
  "/smki/notulen": ["notulen", "rapat"],
  "/smki/pelaporan-insiden": ["insiden", "lapor gangguan"],
  "/smki/pemeriksaan-cctv": ["cek cctv", "pemeriksaan cctv"],
  "/smki/reviu-cctv": ["cctv", "reviu cctv"],
  "/smki/perubahan-it": ["perubahan smki"],
  "/smki/review-log": ["review log", "log sistem"],
  "/smki/risk-register": ["risiko", "risk register"],

  // === FORM TAMBAH / INPUT DATA ===
  "/smki/notulen/tambah": ["tambah notulen", "buat notulen", "isi notulen", "mau catat rapat", "bikin notulen"],
  "/smki/pelaporan-insiden/tambah": ["tambah insiden", "lapor insiden", "buat insiden", "ada insiden", "mau lapor gangguan"],
  "/smki/perubahan-it/create": ["tambah perubahan it", "buat perubahan it", "buat rfc smki", "ajukan perubahan smki"],
  "/smki/backup-restore/tambah": ["tambah backup", "input backup", "buat backup", "catat backup"],
  "/smki/daftar-aset-sdm/create": ["tambah aset sdm", "input aset sdm", "buat aset sdm", "tambah personil"],
  "/smki/aset-informasi/input": ["tambah aset informasi", "input aset informasi", "buat aset info"],
  "/smki/hak-akses-ti/form": ["form hak akses ti", "tambah hak akses ti", "isi hak akses", "minta akses ti"],
  "/smki/evaluasi-drp/tambah": ["tambah drp", "buat evaluasi drp", "isi drp"],
  "/smki/evaluasi-penyedia/baru": ["tambah evaluasi penyedia", "nilai vendor baru", "evaluasi vendor baru"],
  "/smki/review-log/tambah": ["tambah review log", "input review log", "catat log"],
  "/smki/reviu-cctv/tambah": ["tambah reviu cctv", "input cctv", "catat cctv"],
  "/smki/tindakan-perbaikan/tambah": ["tambah tindakan perbaikan", "buat korektif", "input perbaikan"],
  "/smki/removable-media/tambah": ["tambah removable media", "input usb", "daftar flashdisk"],
  "/smki/perangkat-pribadi/tambah": ["tambah perangkat pribadi", "daftar byod", "input laptop pribadi"],
  "/smki/screening-karyawan/tambah": ["tambah screening", "input screening", "screening baru"],
  "/smki/laporan-audit/input": ["input laporan audit", "tambah audit", "buat laporan audit"],
  "/smki/laporan-audit-tahunan/input": ["input audit tahunan", "tambah audit tahunan"],

  // === FORM MODAL SMKI (?action=create) ===
  "/smki/daftar-aset-ti?action=create": ["tambah aset", "tambah aset ti", "input aset ti", "mau tambah aset", "buat aset ti"],
  "/smki/aset-sistem-informasi?action=create": ["tambah aset sistem", "input aset sistem informasi"],
  "/smki/berita-acara?action=create": ["tambah berita acara", "buat berita acara", "bikin ba"],
  "/smki/daftar-penyedia?action=create": ["tambah penyedia", "tambah vendor", "input vendor"],
  "/smki/daftar-rekaman?action=create": ["tambah rekaman", "input rekaman smki"],
  "/smki/evaluasi-kepatuhan?action=create": ["tambah evaluasi kepatuhan", "input kepatuhan"],
  "/smki/formulir-daftar-aset-virtualisasi?action=create": ["tambah aset virtualisasi", "tambah vm", "input virtualisasi"],
  "/smki/formulir-hardening?action=create": ["tambah hardening", "isi hardening"],
  "/smki/hak-akses-fisik?action=create": ["tambah hak akses fisik", "input akses fisik"],
  "/smki/laporan-kerusakan?action=create": ["tambah laporan kerusakan", "lapor kerusakan", "perangkat rusak"],
  "/smki/log-perubahan?action=create": ["tambah log perubahan", "catat perubahan"],
  "/smki/pemeriksaan-cctv?action=create": ["tambah pemeriksaan cctv", "isi cek cctv"],
  "/smki/rencana-audit?action=create": ["tambah rencana audit", "buat jadwal audit"],
  "/smki/review-hak-akses?action=create": ["tambah review hak akses", "cek hak akses baru"],
  "/smki/risk-register?action=create": ["tambah risiko", "tambah risk register", "input risiko"],
  "/smki/software-standar?action=create": ["tambah software standar", "input software"],
  "/smki/user-access-matrix?action=create": ["tambah access matrix", "tambah matriks akses"],
};

export const NAV_SUCCESS_REPLIES: string[] = [
  "Siap! Saya antar ke halaman {title} ya.",
  "Oke, langsung meluncur ke {title}!",
  "Baik, membukakan {title} untuk Anda.",
  "Meluncur ke {title}, selamat bekerja!",
];
