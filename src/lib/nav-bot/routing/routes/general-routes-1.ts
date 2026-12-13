import type { NavRouteItem } from "../route-registry";

export const GENERAL_ROUTES_1: NavRouteItem[] = [
  // === ADMIN ROUTES ===
  {
    path: "/admin/dashboard",
    title: "Admin Dashboard",
    description: "Dashboard utama administrator",
    category: "Admin",
    allowedRoles: ["admin"],
    keywords: ["admin", "dashboard admin", "beranda admin", "panel admin"],
  },
  {
    path: "/admin/users",
    title: "Manajemen Pengguna",
    description: "Kelola akun pengguna dan role",
    category: "Admin",
    allowedRoles: ["admin"],
    keywords: ["user", "users", "pengguna", "kelola user", "tambah user", "akun", "role"],
  },
  {
    path: "/admin/bidang-services",
    title: "Layanan Bidang",
    description: "Kelola layanan per bidang",
    category: "Admin",
    allowedRoles: ["admin"],
    keywords: ["bidang", "layanan bidang", "bidang services"],
  },
  {
    path: "/admin/service-matrix",
    title: "Service Matrix",
    description: "Pengaturan matriks layanan dan hak akses",
    category: "Admin",
    allowedRoles: ["admin"],
    keywords: ["service matrix", "matriks layanan", "matriks", "hak akses layanan"],
  },

  // === UMUM & DASHBOARD ===
  {
    path: "/dashboard",
    title: "Dashboard Utama",
    description: "Halaman beranda aplikasi",
    category: "Umum",
    allowedRoles: ["user", "admin"],
    keywords: ["dashboard", "beranda", "home", "utama", "awal"],
  },
  {
    path: "/profil",
    title: "Profil Saya",
    description: "Lihat dan ubah profil pengguna",
    category: "Umum",
    allowedRoles: ["user", "admin"],
    keywords: ["profil", "profile", "akun saya", "data diri", "ganti password"],
  },
  {
    path: "/master",
    title: "Data Master",
    description: "Pengelolaan data master aplikasi",
    category: "Umum",
    allowedRoles: ["user", "admin"],
    keywords: ["master", "data master", "referensi"],
  },
  {
    path: "/wa-bot",
    title: "Integrasi WhatsApp Bot",
    description: "Pengaturan dan status bot WhatsApp",
    category: "Integrasi",
    allowedRoles: ["user", "admin"],
    keywords: ["wa", "whatsapp", "wa bot", "bot wa", "integrasi wa"],
  },

  // === SPD ===
  {
    path: "/spd",
    title: "Daftar SPD",
    description: "Daftar Surat Perjalanan Dinas",
    category: "SPD",
    allowedRoles: ["user", "admin"],
    keywords: ["spd", "sppd", "surat perjalanan dinas", "daftar spd", "perjalanan dinas"],
  },
  {
    path: "/spd/input",
    title: "Input SPD Baru",
    description: "Buat Surat Perjalanan Dinas baru",
    category: "SPD",
    allowedRoles: ["user", "admin"],
    keywords: ["input spd", "buat spd", "tambah spd", "buat sppd", "spd baru"],
  },

  // === FORM PERUBAHAN IT ===
  {
    path: "/form-perubahan-it",
    title: "Form Perubahan IT",
    description: "Pengajuan Request for Change (RFC)",
    category: "Perubahan IT",
    allowedRoles: ["user", "admin"],
    keywords: ["form perubahan it", "perubahan it", "rfc", "ajukan perubahan"],
  },
  {
    path: "/form-perubahan-it/pengerjaan",
    title: "Pengerjaan Perubahan IT",
    description: "Daftar pengerjaan tiket perubahan IT",
    category: "Perubahan IT",
    allowedRoles: ["user", "admin"],
    keywords: ["pengerjaan perubahan it", "tiket perubahan", "progres rfc"],
  },
  {
    path: "/perubahan-it/dashboard",
    title: "Dashboard Perubahan IT",
    description: "Ringkasan statistik perubahan IT",
    category: "Perubahan IT",
    allowedRoles: ["user", "admin"],
    keywords: ["dashboard perubahan it", "statistik rfc", "rekap perubahan it"],
  },
];
