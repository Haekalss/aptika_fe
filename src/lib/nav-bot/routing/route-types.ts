export type UserRole = "user" | "admin";

export interface MainModuleItem {
  id: string;
  title: string;
  description: string;
  allowedRoles: UserRole[];
  defaultPath: string;
  prefixes: string[];
}

export const MAIN_MODULES: MainModuleItem[] = [
  {
    id: "administrasisurat",
    title: "Administrasi Surat",
    description: "Nota dinas, hasil pentest, kerentanan",
    allowedRoles: ["user", "admin"],
    defaultPath: "/administrasisurat",
    prefixes: ["/administrasisurat", "/spd"],
  },
  {
    id: "magang",
    title: "Magang",
    description: "Data & monitoring peserta magang",
    allowedRoles: ["user", "admin"],
    defaultPath: "/magang/dashboard",
    prefixes: ["/magang"],
  },
  {
    id: "tugas",
    title: "Manajemen Tugas Digital",
    description: "Papan tugas & kolaborasi tim",
    allowedRoles: ["user", "admin"],
    defaultPath: "/manajementugasdigital",
    prefixes: ["/manajementugasdigital"],
  },
  {
    id: "iki",
    title: "IKI Report",
    description: "Integrasi, Pengelolaan & Rekayasa Aplikasi",
    allowedRoles: ["user", "admin"],
    defaultPath: "/integrasiinteroperabilitas/dashboard",
    prefixes: [
      "/integrasiinteroperabilitas",
      "/pengelolaanaplikasi",
      "/rekayasaaplikasi",
      "/sadajabar",
      "/smartjabar",
      "/sidebarjabar",
    ],
  },
  {
    id: "smki",
    title: "SMKI",
    description: "Aset, Kontrol Akses, Audit & Keamanan",
    allowedRoles: ["user", "admin"],
    defaultPath: "/smki",
    prefixes: ["/smki"],
  },
  {
    id: "master",
    title: "Data Master",
    description: "Referensi data sistem & aset TI",
    allowedRoles: ["user", "admin"],
    defaultPath: "/master",
    prefixes: ["/master", "/daftar-aset-ti"],
  },
  {
    id: "wabot",
    title: "WhatsApp Bot & Asisten",
    description: "Monitoring koneksi & asisten WA",
    allowedRoles: ["user", "admin"],
    defaultPath: "/wa-bot",
    prefixes: ["/wa-bot"],
  },
  {
    id: "admin",
    title: "Administrasi",
    description: "Kelola pengguna, bidang & matriks layanan",
    allowedRoles: ["admin"],
    defaultPath: "/admin/users",
    prefixes: ["/admin"],
  },
];

export interface NavRouteItem {
  /** Identifier stabil untuk route statis. Default: path route itu sendiri. */
  routeId?: string;
  path: string;
  title: string;
  description: string;
  category: string;
  allowedRoles: UserRole[];
  keywords: string[];
}

export type NavAction = "navigate" | "open_form" | "suggest" | "chat";

/** Skor matcher minimal agar navigasi boleh otomatis (tanpa konfirmasi). */
export const NAV_AUTO_NAVIGATE_MIN_SCORE = 0.85;
/** Confidence LLM minimal agar usulan route boleh otomatis dibuka. */
export const NAV_LLM_AUTO_NAVIGATE_MIN_CONFIDENCE = 0.85;
