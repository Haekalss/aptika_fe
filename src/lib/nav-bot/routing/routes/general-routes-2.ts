import type { NavRouteItem } from "../route-registry";

export const GENERAL_ROUTES_2: NavRouteItem[] = [

  // === ADMINISTRASI SURAT ===
  {
    path: "/administrasisurat",
    title: "Administrasi Surat",
    description: "Halaman utama administrasi surat",
    category: "Administrasi Surat",
    allowedRoles: ["user", "admin"],
    keywords: ["administrasi surat", "surat", "persuratan"],
  },
  {
    path: "/administrasisurat/nota-dinas",
    title: "Nota Dinas",
    description: "Pengelolaan nota dinas",
    category: "Administrasi Surat",
    allowedRoles: ["user", "admin"],
    keywords: ["nota dinas", "nodin", "surat nota dinas"],
  },
  {
    path: "/administrasisurat/hasil-pentest",
    title: "Hasil Pentest",
    description: "Dokumen hasil penetration testing",
    category: "Administrasi Surat",
    allowedRoles: ["user", "admin"],
    keywords: ["pentest", "hasil pentest", "penetration test", "uji keamanan"],
  },
  {
    path: "/administrasisurat/kerentanan",
    title: "Laporan Kerentanan",
    description: "Daftar temuan kerentanan sistem",
    category: "Administrasi Surat",
    allowedRoles: ["user", "admin"],
    keywords: ["kerentanan", "vulnerability", "celah keamanan"],
  },

  // === MANAJEMEN TUGAS & ASET ===
  {
    path: "/manajementugasdigital",
    title: "Manajemen Tugas Digital",
    description: "Papan tugas dan kolaborasi tim",
    category: "Tugas & Proyek",
    allowedRoles: ["user", "admin"],
    keywords: ["tugas", "manajemen tugas", "board", "kanban", "tugas digital"],
  },
  {
    path: "/daftar-aset-ti",
    title: "Daftar Aset TI",
    description: "Inventaris aset teknologi informasi",
    category: "Aset",
    allowedRoles: ["user", "admin"],
    keywords: ["aset ti", "daftar aset", "inventaris ti", "perangkat ti"],
  },

  // === LAYANAN & APLIKASI ===
  {
    path: "/integrasiinteroperabilitas/dashboard",
    title: "Integrasi & Interoperabilitas",
    description: "Dashboard integrasi dan interoperabilitas",
    category: "Layanan",
    allowedRoles: ["user", "admin"],
    keywords: ["integrasi", "interoperabilitas", "api", "koneksi data"],
  },
  {
    path: "/pengelolaanaplikasi/dashboard",
    title: "Pengelolaan Aplikasi",
    description: "Dashboard pengelolaan aplikasi",
    category: "Layanan",
    allowedRoles: ["user", "admin"],
    keywords: ["pengelolaan aplikasi", "kelola aplikasi", "daftar aplikasi"],
  },
  {
    path: "/rekayasaaplikasi/dashboard",
    title: "Rekayasa Aplikasi",
    description: "Dashboard rekayasa aplikasi",
    category: "Layanan",
    allowedRoles: ["user", "admin"],
    keywords: ["rekayasa aplikasi", "pengembangan aplikasi"],
  },
  {
    path: "/sadajabar/dashboard",
    title: "Sada Jabar",
    description: "Dashboard Sada Jabar",
    category: "Layanan",
    allowedRoles: ["user", "admin"],
    keywords: ["sadajabar", "sada jabar"],
  },
  {
    path: "/smartjabar/dashboard",
    title: "Smart Jabar",
    description: "Dashboard Smart Jabar",
    category: "Layanan",
    allowedRoles: ["user", "admin"],
    keywords: ["smartjabar", "smart jabar"],
  },
  {
    path: "/sidebarjabar/dashboard",
    title: "Sidebar Jabar",
    description: "Dashboard Sidebar Jabar",
    category: "Layanan",
    allowedRoles: ["user", "admin"],
    keywords: ["sidebarjabar", "sidebar jabar"],
  },
  {
    path: "/magang/dashboard",
    title: "Dashboard Magang",
    description: "Monitoring dan data peserta magang",
    category: "Layanan",
    allowedRoles: ["user", "admin"],
    keywords: ["magang", "pkl", "peserta magang", "dashboard magang"],
  },

  // === SMKI ===
  {
    path: "/daftar-aset-ti?action=create",
    title: "Tambah Aset TI",
    description: "Buka form tambah daftar aset TI",
    category: "Aset TI",
    allowedRoles: ["user", "admin"],
    keywords: ["tambah aset", "tambah aset ti", "buat aset ti", "input aset ti"],
  },
];
