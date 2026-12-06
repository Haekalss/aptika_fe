import { GENERAL_ROUTES_1 } from "./routes/general-routes-1";
import { GENERAL_ROUTES_2 } from "./routes/general-routes-2";
import { SMKI_ROUTES_1 } from "./routes/smki-routes-1";
import { SMKI_ROUTES_2 } from "./routes/smki-routes-2";
import { SMKI_CREATE_ROUTES_1 } from "./routes/smki-create-routes-1";
import { SMKI_CREATE_ROUTES_2 } from "./routes/smki-create-routes-2";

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
    title: "Panel Admin",
    description: "Kelola user, bidang & service matrix",
    allowedRoles: ["admin"],
    defaultPath: "/admin/dashboard",
    prefixes: ["/admin"],
  },
];

export interface NavRouteItem {
  path: string;
  title: string;
  description: string;
  category: string;
  allowedRoles: UserRole[];
  keywords: string[];
}


export const NAV_ROUTE_REGISTRY: NavRouteItem[] = [
  ...GENERAL_ROUTES_1,
  ...GENERAL_ROUTES_2,
  ...SMKI_ROUTES_1,
  ...SMKI_ROUTES_2,
  ...SMKI_CREATE_ROUTES_1,
  ...SMKI_CREATE_ROUTES_2,
];
