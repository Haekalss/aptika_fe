import type { LucideIcon } from "lucide-react";
import {
  FileText,
  Layers,
  ShieldAlert,
  TriangleAlert,
  PlaneTakeoff,
  Laptop,
  Network,
  Cpu,
  LayoutTemplate,
  Smartphone,
  Database,
  ShieldCheck,
  MessageSquare,
  LayoutDashboard,
  QrCode,
  Megaphone,
  Sliders,
  Sparkles,
  CalendarClock,
  Activity,
} from "lucide-react";
import {
  SMKI_GROUPS,
  SMKI_OVERVIEW,
  modulesByGroup,
} from "@/components/smki/modules";

export interface ModuleChildMenuItem {
  kind?: "item";
  label: string;
  title: string;
  desc: string;
  path: string;
  matchPrefix: string;
  queryTab?: string;
  defaultTab?: boolean;
  exact?: boolean;
  Icon: LucideIcon;
}

export interface ModuleChildGroupHeader {
  kind: "group";
  label: string;
}

export type ModuleChildEntry = ModuleChildMenuItem | ModuleChildGroupHeader;

export interface FocusedModuleConfig {
  id: string;
  title: string;
  basePaths: string[];
  Icon: LucideIcon;
  children: ModuleChildEntry[];
}

export const ADMINISTRASI_SURAT_NAV: FocusedModuleConfig = {
  id: "administrasi-surat",
  title: "Administrasi Surat",
  basePaths: ["/administrasisurat", "/spd", "/perubahan-it"],
  Icon: FileText,
  children: [
    {
      label: "Ringkasan Surat",
      title: "Administrasi Surat",
      desc: "Kelola seluruh kategori surat kedinasan secara terpadu.",
      path: "/administrasisurat",
      matchPrefix: "/administrasisurat",
      exact: true,
      Icon: Layers,
    },
    {
      label: "Nota Dinas",
      title: "Nota Dinas Kedinasan",
      desc: "Kelola surat komunikasi internal kedinasan antar unit kerja.",
      path: "/administrasisurat/nota-dinas",
      matchPrefix: "/administrasisurat/nota-dinas",
      Icon: FileText,
    },
    {
      label: "Hasil Pentest",
      title: "Pemberitahuan Hasil Pentest",
      desc: "Arsipkan laporan resmi hasil pengujian keamanan aplikasi dan infrastruktur TI.",
      path: "/administrasisurat/hasil-pentest",
      matchPrefix: "/administrasisurat/hasil-pentest",
      Icon: ShieldAlert,
    },
    {
      label: "Pemberitahuan Kerentanan",
      title: "Pemberitahuan Kerentanan Keamanan",
      desc: "Kelola peringatan dini celah keamanan kritis dan rekomendasi perbaikan.",
      path: "/administrasisurat/kerentanan",
      matchPrefix: "/administrasisurat/kerentanan",
      Icon: TriangleAlert,
    },
    {
      label: "SPD (Perjalanan Dinas)",
      title: "Surat Perjalanan Dinas (SPD)",
      desc: "Kelola dokumen penugasan, visum, dan pertanggungjawaban perjalanan dinas.",
      path: "/spd",
      matchPrefix: "/spd",
      Icon: PlaneTakeoff,
    },
    {
      label: "Permohonan TI",
      title: "Permohonan Perubahan TI",
      desc: "Kelola surat pengajuan dukungan dan perubahan konfigurasi TI.",
      path: "/perubahan-it/dashboard",
      matchPrefix: "/perubahan-it",
      Icon: Laptop,
    },
  ],
};

export const IKI_REPORT_NAV: FocusedModuleConfig = {
  id: "iki-report",
  title: "IKI Report",
  basePaths: [
    "/integrasiinteroperabilitas",
    "/pengelolaanaplikasi",
    "/rekayasaaplikasi",
    "/sidebarjabar",
    "/smartjabar",
    "/sadajabar",
  ],
  Icon: Layers,
  children: [
    {
      label: "Integrasi Interoperabilitas",
      title: "Integrasi Interoperabilitas",
      desc: "Pusat tata kelola integrasi data dan interkoneksi sistem.",
      path: "/integrasiinteroperabilitas/dashboard",
      matchPrefix: "/integrasiinteroperabilitas",
      Icon: Network,
    },
    {
      label: "Pengelolaan Aplikasi",
      title: "Pengelolaan Aplikasi",
      desc: "Rekapitulasi pengelolaan operasional aplikasi perangkat daerah.",
      path: "/pengelolaanaplikasi/dashboard",
      matchPrefix: "/pengelolaanaplikasi",
      Icon: Layers,
    },
    {
      label: "Rekayasa Aplikasi",
      title: "Rekayasa Aplikasi",
      desc: "Monitoring pengembangan dan rekayasa perangkat lunak.",
      path: "/rekayasaaplikasi/dashboard",
      matchPrefix: "/rekayasaaplikasi",
      Icon: Cpu,
    },
    {
      label: "Sidebar Jabar",
      title: "Sidebar Jabar",
      desc: "Rekapitulasi kinerja layanan Sidebar Jawa Barat.",
      path: "/sidebarjabar/dashboard",
      matchPrefix: "/sidebarjabar",
      Icon: LayoutTemplate,
    },
    {
      label: "Smart Jabar",
      title: "Smart Jabar",
      desc: "Monitoring capaian indikator layanan Smart Jabar.",
      path: "/smartjabar/dashboard",
      matchPrefix: "/smartjabar",
      Icon: Smartphone,
    },
    {
      label: "Sada Jabar",
      title: "Sada Jabar",
      desc: "Rekapitulasi capaian layanan Satu Data Jawa Barat.",
      path: "/sadajabar/dashboard",
      matchPrefix: "/sadajabar",
      Icon: Database,
    },
  ],
};

function buildSmkiChildren(): ModuleChildEntry[] {
  const entries: ModuleChildEntry[] = [
    {
      label: SMKI_OVERVIEW.label,
      title: SMKI_OVERVIEW.title,
      desc: SMKI_OVERVIEW.desc,
      path: "/smki",
      matchPrefix: "/smki",
      exact: true,
      Icon: ShieldCheck,
    },
  ];

  for (const group of SMKI_GROUPS) {
    entries.push({ kind: "group", label: group.label });
    for (const m of modulesByGroup(group.id)) {
      entries.push({
        label: m.label,
        title: m.title,
        desc: m.desc,
        path: m.path,
        matchPrefix: m.path,
        Icon: m.icon,
      });
    }
  }
  return entries;
}

export const SMKI_NAV: FocusedModuleConfig = {
  id: "smki",
  title: "SMKI",
  basePaths: ["/smki", "/daftar-aset-ti"],
  Icon: ShieldCheck,
  children: buildSmkiChildren(),
};

export const WHATSAPP_BOT_NAV: FocusedModuleConfig = {
  id: "whatsapp-bot",
  title: "WhatsApp Bot & Asisten",
  basePaths: ["/wa-bot"],
  Icon: MessageSquare,
  children: [
    {
      label: "Ringkasan WA Bot",
      title: "Ringkasan WA Bot",
      desc: "Ringkasan status koneksi, pesan, dan otomatisasi WhatsApp Bot.",
      path: "/wa-bot?tab=ringkasan",
      matchPrefix: "/wa-bot",
      queryTab: "ringkasan",
      defaultTab: true,
      Icon: LayoutDashboard,
    },
    { kind: "group", label: "Manajemen Bot" },
    {
      label: "Koneksi WhatsApp",
      title: "Koneksi WhatsApp",
      desc: "Tautkan perangkat dan pantau status koneksi Baileys WhatsApp.",
      path: "/wa-bot?tab=koneksi",
      matchPrefix: "/wa-bot",
      queryTab: "koneksi",
      Icon: QrCode,
    },
    {
      label: "Chat Personal & Grup",
      title: "Chat Personal & Grup",
      desc: "Kirim pesan broadcast dan pengumuman ke personal maupun grup.",
      path: "/wa-bot?tab=broadcast",
      matchPrefix: "/wa-bot",
      queryTab: "broadcast",
      Icon: Megaphone,
    },
    {
      label: "Web Chat & Kategori",
      title: "Web Chat & Kategori",
      desc: "Uji percakapan asisten data interaktif langsung dari web.",
      path: "/wa-bot?tab=chat",
      matchPrefix: "/wa-bot",
      queryTab: "chat",
      Icon: MessageSquare,
    },
    { kind: "group", label: "Otomatisasi & AI" },
    {
      label: "Automation Manual",
      title: "Automation Manual",
      desc: "Atur kata kunci dan balasan otomatis secara manual.",
      path: "/wa-bot?tab=automation",
      matchPrefix: "/wa-bot",
      queryTab: "automation",
      Icon: Sliders,
    },
    {
      label: "Smart Chat AI",
      title: "Smart Chat AI",
      desc: "Konfigurasi gaya bahasa dan perilaku asisten AI WhatsApp.",
      path: "/wa-bot?tab=smart-ai",
      matchPrefix: "/wa-bot",
      queryTab: "smart-ai",
      Icon: Sparkles,
    },
    {
      label: "Agenda & Scheduling",
      title: "Agenda & Scheduling",
      desc: "Kelola agenda harian dan penjadwalan broadcast otomatis.",
      path: "/wa-bot?tab=scheduling",
      matchPrefix: "/wa-bot",
      queryTab: "scheduling",
      Icon: CalendarClock,
    },
    { kind: "group", label: "Monitoring" },
    {
      label: "Log Aktivitas WA",
      title: "Log Aktivitas WA",
      desc: "Pantau riwayat pesan masuk dan keluar WhatsApp Bot.",
      path: "/wa-bot?tab=log",
      matchPrefix: "/wa-bot",
      queryTab: "log",
      Icon: Activity,
    },
  ],
};

// Registry of modules that have drill-down child menus
export const FOCUSED_MODULE_REGISTRY: FocusedModuleConfig[] = [
  ADMINISTRASI_SURAT_NAV,
  IKI_REPORT_NAV,
  SMKI_NAV,
  WHATSAPP_BOT_NAV,
];

// Single-page / tabbed modules that stay in the persistent sidebar
const SINGLE_MODULE_PREFIXES: Array<{ id: string; prefix: string }> = [
  { id: "magang", prefix: "/magang" },
  { id: "manajemen-tugas-digital", prefix: "/manajementugasdigital" },
  { id: "data-master", prefix: "/master" },
  { id: "admin-users", prefix: "/admin/users" },
  { id: "admin-service-matrix", prefix: "/admin/service-matrix" },
  { id: "admin-bidang-services", prefix: "/admin/bidang-services" },
];

function matchesBasePath(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function resolveFocusedModule(pathname: string): FocusedModuleConfig | null {
  for (const mod of FOCUSED_MODULE_REGISTRY) {
    if (mod.basePaths.some((base) => matchesBasePath(pathname, base))) {
      return mod;
    }
  }
  return null;
}

export function resolveActiveModuleId(pathname: string): string | null {
  const focused = resolveFocusedModule(pathname);
  if (focused) return focused.id;
  for (const single of SINGLE_MODULE_PREFIXES) {
    if (matchesBasePath(pathname, single.prefix)) {
      return single.id;
    }
  }
  return null;
}

export function isPersistentWorkspaceRoute(pathname: string): boolean {
  if (!pathname || pathname.includes("/print")) return false;
  if (
    pathname === "/dashboard" ||
    pathname === "/profile" ||
    pathname.startsWith("/admin")
  ) {
    return true;
  }
  return resolveActiveModuleId(pathname) !== null;
}

export function isChildNavItemActive(
  item: ModuleChildMenuItem,
  pathname: string,
  currentTab?: string | null
): boolean {
  if (item.queryTab) {
    if (pathname !== item.matchPrefix) return false;
    if (!currentTab) return Boolean(item.defaultTab);
    return currentTab === item.queryTab;
  }
  if (item.exact) return pathname === item.path;
  if (item.path === "/daftar-aset-ti") {
    return pathname === "/daftar-aset-ti" || pathname === "/smki/daftar-aset-ti";
  }
  return pathname === item.path || pathname.startsWith(`${item.matchPrefix}/`) || pathname === item.matchPrefix;
}
