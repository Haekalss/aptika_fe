/**
 * Daftar keyword singkat & ramah pengguna awam untuk seluruh menu & submenu Aptika Tools.
 * Key = path halaman (harus sama persis dengan route-registry.ts), Value = array kata kunci.
 */
export const NAV_KEYWORDS: Record<string, string[]> = {
  // === ADMIN ===
  "/admin/dashboard": ["admin", "panel admin", "beranda admin"],
  "/admin/users": ["user", "akun", "pengguna", "kelola user", "role", "manajemen user"],
  "/admin/bidang-services": ["bidang", "layanan bidang"],
  "/admin/service-matrix": ["matriks", "service matrix", "hak layanan"],

  // === UMUM & DASHBOARD ===
  "/dashboard": ["home", "beranda", "dashboard", "awal", "utama"],
  "/profil": ["profil", "akun saya", "password", "ganti password"],
  "/master": ["master", "data master", "referensi"],
  "/wa-bot": ["wa", "whatsapp", "bot wa", "whatsapp bot"],

  // === SPD ===
  "/spd": ["spd", "sppd", "perjalanan dinas", "daftar spd"],
  "/spd/input": ["buat spd", "input spd", "tambah spd", "tambah sppd", "isi spd"],

  // === PERUBAHAN IT ===
  "/form-perubahan-it": ["rfc", "ubah it", "form perubahan", "perubahan it", "ajukan perubahan"],
  "/form-perubahan-it/pengerjaan": ["pengerjaan rfc", "tiket it", "progres it", "progres rfc"],
  "/perubahan-it/dashboard": ["rekap rfc", "statistik it", "dashboard perubahan it"],

  // === ADMINISTRASI SURAT ===
  "/administrasisurat": ["surat", "persuratan", "administrasi surat", "surat masuk", "surat keluar", "disposisi"],
  "/administrasisurat/nota-dinas": ["nodin", "nota dinas", "buat nodin"],
  "/administrasisurat/hasil-pentest": ["pentest", "uji keamanan", "hasil pentest"],
  "/administrasisurat/kerentanan": ["kerentanan", "celah", "vuln", "temuan kerentanan"],

  // === TUGAS & ASET ===
  "/manajementugasdigital": ["tugas", "board", "kanban", "manajemen tugas", "tugas digital"],
  "/daftar-aset-ti": ["aset ti", "daftar aset ti", "inventaris ti", "halaman aset ti"],
  "/daftar-aset-ti?action=create": ["tambah aset", "tambah aset ti", "buat aset ti", "input aset ti", "mau tambah aset"],

  // === IKI REPORT / LAYANAN ===
  "/integrasiinteroperabilitas/dashboard": ["integrasi", "api", "interoperabilitas"],
  "/pengelolaanaplikasi/dashboard": ["aplikasi", "kelola aplikasi", "pengelolaan aplikasi"],
  "/rekayasaaplikasi/dashboard": ["rekayasa", "dev aplikasi", "rekayasa aplikasi"],
  "/sadajabar/dashboard": ["sadajabar", "sada jabar"],
  "/smartjabar/dashboard": ["smartjabar", "smart jabar"],
  "/sidebarjabar/dashboard": ["sidebarjabar", "sidebar jabar"],
  "/magang/dashboard": ["magang", "pkl", "peserta magang", "anak magang"],

  // === SMKI ===
  "/smki": ["smki", "keamanan", "iso", "dashboard smki", "menu smki", "ringkasan smki"],
  "/smki/aset-informasi": ["aset info", "aset informasi", "data aset informasi", "halaman aset informasi", "fr028", "fr-028"],
  "/smki/aset-sistem-informasi": ["aset sistem", "sistem informasi", "aset sistem informasi"],
  "/smki/daftar-aset-sdm": ["aset sdm", "daftar aset sdm", "data pegawai smki", "personil smki"],
  "/smki/daftar-aset-ti": ["aset ti smki", "daftar aset ti smki", "inventaris ti smki", "barang ti"],
  "/smki/formulir-daftar-aset-virtualisasi": ["vm", "virtualisasi", "aset virtualisasi"],
  "/smki/daftar-penyedia": ["daftar penyedia", "list penyedia", "data vendor", "daftar vendor", "fr020", "fr-020"],
  "/smki/daftar-rekaman": ["daftar rekaman", "rekaman smki", "arsip smki", "rekaman dokumen"],
  "/smki/evaluasi-penyedia": ["evaluasi penyedia", "evaluasi vendor", "penilaian penyedia", "nilai vendor"],
  "/smki/removable-media": ["usb", "flashdisk", "removable", "removable media", "hardisk eksternal"],
  "/smki/software-standar": ["software", "aplikasi standar", "software standar", "daftar software"],
  "/smki/hak-akses-fisik": ["akses fisik", "ruang server", "hak akses fisik", "fr019", "fr-019"],
  "/smki/hak-akses-ti": ["hak akses", "akses ti", "hak akses ti"],
  "/smki/perangkat-pribadi": ["byod", "laptop pribadi", "perangkat pribadi"],
  "/smki/review-hak-akses": ["cek akses", "review akses", "review hak akses", "reviu hak akses"],
  "/smki/screening-karyawan": ["screening", "rekrutmen", "screening karyawan"],
  "/smki/user-access-matrix": ["matriks akses", "access matrix", "user access matrix"],
  "/smki/evaluasi-drp": ["drp", "disaster recovery", "evaluasi drp"],
  "/smki/evaluasi-kepatuhan": ["kepatuhan", "compliance", "evaluasi kepatuhan"],
  "/smki/laporan-audit": ["audit", "laporan audit", "hasil audit"],
  "/smki/laporan-audit-tahunan": ["audit tahunan", "laporan audit tahunan"],
  "/smki/rencana-audit": ["jadwal audit", "rencana audit"],
  "/smki/tindakan-perbaikan": ["perbaikan", "korektif", "tindakan perbaikan"],
  "/smki/backup-restore": ["backup", "restore", "cadangan", "backup restore"],
  "/smki/berita-acara": ["ba", "berita acara", "penghancuran media"],
  "/smki/capacity-planning": ["capacity planning", "kapasitas smki"],
  "/smki/capacity-planning/server": ["capacity planning server", "kapasitas server"],
  "/smki/capacity-planning/network": ["capacity planning network", "kapasitas network", "kapasitas jaringan"],
  "/smki/capacity-planning/export": ["export capacity planning", "ekspor kapasitas"],
  "/smki/formulir-hardening": ["hardening", "formulir hardening"],
  "/smki/kerentanan-web": ["kerentanan web", "checklist kerentanan", "xss", "sql injection", "owasp"],
  "/smki/daftar-kriptografi": ["kriptografi", "daftar kriptografi", "enkripsi", "sha-256", "ssl", "tls"],
  "/smki/rekomendasi-keamanan": ["fr042", "fr-042", "rekomendasi keamanan", "minimum keamanan"],
  "/smki/komunikasi": ["komunikasi smki", "matriks komunikasi"],
  "/smki/komunikasi/pratinjau": ["pratinjau komunikasi", "preview komunikasi"],
  "/smki/pemantauan-konfigurasi": ["pemantauan konfigurasi", "fr048", "fr-048"],
  "/smki/pemantauan-konfigurasi/master": ["master konfigurasi", "master pemantauan konfigurasi"],
  "/smki/laporan-kerusakan": ["rusak", "kerusakan", "laporan kerusakan"],
  "/smki/log-perubahan": ["log perubahan", "riwayat perubahan"],
  "/smki/matrix-competency": ["kompetensi", "matrix competency", "kompetensi pegawai", "pelatihan"],
  "/smki/notulen": ["notulen", "rapat", "notulen rapat"],
  "/smki/pelaporan-insiden": ["insiden", "lapor gangguan", "pelaporan insiden"],
  "/smki/pemeriksaan-cctv": ["cek cctv", "pemeriksaan cctv"],
  "/smki/reviu-cctv": ["cctv", "reviu cctv", "review cctv"],
  "/smki/perubahan-it": ["perubahan smki", "smki perubahan it"],
  "/smki/review-log": ["review log", "log sistem", "reviu log"],
  "/smki/risk-register": ["risiko", "risk register", "manajemen risiko"],

  // === FORM TAMBAH / INPUT DATA TERPISAH ===
  "/smki/notulen/tambah": ["tambah notulen", "buat notulen", "isi notulen", "catat rapat", "bikin notulen"],
  "/smki/pelaporan-insiden/tambah": ["tambah insiden", "lapor insiden", "buat insiden", "tambah pelaporan insiden", "lapor gangguan"],
  "/smki/perubahan-it/create": ["tambah perubahan it", "buat perubahan it", "input perubahan it", "buat rfc smki", "ajukan perubahan smki"],
  "/smki/backup-restore/tambah": ["tambah backup", "tambah backup restore", "input backup", "buat backup", "catat backup"],
  "/smki/daftar-aset-sdm/create": ["tambah aset sdm", "tambah daftar aset sdm", "input aset sdm", "buat aset sdm", "tambah personil"],
  "/smki/aset-informasi/input": ["tambah aset informasi", "input aset informasi", "buat aset informasi", "buat aset info", "isi fr028"],
  "/smki/evaluasi-drp/tambah": ["tambah drp", "tambah evaluasi drp", "buat evaluasi drp", "isi drp"],
  "/smki/review-log/tambah": ["tambah review log", "input review log", "buat review log", "catat log"],
  "/smki/reviu-cctv/tambah": ["tambah reviu cctv", "buat reviu cctv", "input reviu cctv", "catat cctv"],
  "/smki/tindakan-perbaikan/tambah": ["tambah tindakan perbaikan", "buat tindakan perbaikan", "buat korektif", "input perbaikan"],
  "/smki/removable-media/tambah": ["tambah removable media", "buat removable media", "input usb", "daftar flashdisk"],
  "/smki/screening-karyawan/tambah": ["tambah screening", "tambah screening karyawan", "input screening", "screening baru"],
  "/smki/laporan-audit/input": ["input laporan audit", "tambah laporan audit", "tambah audit", "buat laporan audit"],
  "/smki/laporan-audit-tahunan/input": ["input audit tahunan", "tambah laporan audit tahunan", "tambah audit tahunan", "buat laporan audit tahunan"],

  // === FORM MODAL SMKI (?action=create&createId=btn-create-smki) ===
  "/smki/daftar-aset-ti?action=create&createId=btn-create-smki": ["tambah aset ti smki", "tambah daftar aset ti smki", "input aset ti smki"],
  "/smki/aset-sistem-informasi?action=create&createId=btn-create-smki": ["tambah aset sistem", "tambah aset sistem informasi", "buat aset sistem informasi", "input aset sistem informasi"],
  "/smki/berita-acara?action=create&createId=btn-create-smki": ["tambah berita acara", "buat berita acara", "input berita acara", "bikin ba"],
  "/smki/daftar-penyedia?action=create&createId=btn-create-smki": ["tambah daftar penyedia", "buat daftar penyedia", "tambah penyedia", "tambah vendor", "input vendor"],
  "/smki/evaluasi-kepatuhan?action=create&createId=btn-create-smki": ["tambah evaluasi kepatuhan", "buat evaluasi kepatuhan", "input kepatuhan"],
  "/smki/evaluasi-penyedia?action=create&createId=btn-create-smki": ["tambah evaluasi penyedia", "buat evaluasi penyedia", "nilai vendor baru", "evaluasi vendor baru"],
  "/smki/formulir-daftar-aset-virtualisasi?action=create&createId=btn-create-smki": ["tambah aset virtualisasi", "buat aset virtualisasi", "tambah virtualisasi", "tambah vm", "input virtualisasi"],
  "/smki/formulir-hardening?action=create&createId=btn-create-smki": ["tambah hardening", "tambah formulir hardening", "buat hardening", "isi hardening"],
  "/smki/hak-akses-fisik?action=create&createId=btn-create-smki": ["tambah hak akses fisik", "buat hak akses fisik", "input akses fisik", "tambah fr019"],
  "/smki/hak-akses-ti?action=create&createId=btn-create-smki": ["tambah hak akses ti", "buat hak akses ti", "form hak akses ti", "minta akses ti"],
  "/smki/laporan-kerusakan?action=create&createId=btn-create-smki": ["tambah laporan kerusakan", "buat laporan kerusakan", "lapor kerusakan", "perangkat rusak"],
  "/smki/log-perubahan?action=create&createId=btn-create-smki": ["tambah log perubahan", "buat log perubahan", "catat perubahan"],
  "/smki/matrix-competency?action=create&createId=btn-create-smki": ["tambah matrix competency", "buat matrix competency", "tambah kompetensi"],
  "/smki/pemeriksaan-cctv?action=create&createId=btn-create-smki": ["tambah pemeriksaan cctv", "buat pemeriksaan cctv", "isi cek cctv"],
  "/smki/rencana-audit?action=create&createId=btn-create-smki": ["tambah rencana audit", "buat rencana audit", "buat jadwal audit"],
  "/smki/review-hak-akses?action=create&createId=btn-create-smki": ["tambah review hak akses", "buat review hak akses", "cek hak akses baru"],
  "/smki/risk-register?action=create&createId=btn-create-smki": ["tambah risiko", "tambah risk register", "buat risk register", "input risiko"],
  "/smki/software-standar?action=create&createId=btn-create-smki": ["tambah software standar", "buat software standar", "input software"],
   "/smki/user-access-matrix?action=create&createId=btn-create-smki": ["tambah user access matrix", "buat user access matrix", "tambah access matrix", "tambah matriks akses"],
};

export const NAV_SUCCESS_REPLIES: string[] = [
  "Siap! Saya antar ke {title} ya.",
  "Oke, langsung meluncur ke {title}!",
  "Beress, ini dia halaman {title}.",
  "Meluncur ke {title}, selamat bekerja!",
  "Gas! Membuka {title} untuk Anda.",
  "Sip, langsung saya arahkan ke {title} ya.",
  "Otw ke {title}! Semoga lancar kerjaannya.",
  "Ketemu! Ini halaman {title} yang Anda cari.",
];
