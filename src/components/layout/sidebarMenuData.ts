import {
  Network,
  FileText,
  Layers,
  Cpu,
  LayoutTemplate,
  Smartphone,
  Database,
  Briefcase,
  Users,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SMKI_GROUPS, SMKI_OVERVIEW, modulesByGroup } from "@/components/smki/modules";

export type SmkiSubItem =
  | { kind: "group"; label: string }
  | { kind: "item"; name: string; key: string; icon: LucideIcon; iconColor: string };

export interface SimpleSubItem {
  name: string;
  key: string;
  icon: LucideIcon;
  iconColor: string;
}

export type SidebarSubItem = SmkiSubItem | SimpleSubItem;

export type SidebarMenuItem =
  | {
      type: "single";
      name: string;
      key: string;
      icon: LucideIcon;
      iconColor: string;
    }
  | {
      type: "group";
      name: string;
      icon: LucideIcon;
      iconColor: string;
      subItems: SidebarSubItem[];
    };

export const APP_GROUP_KEYS = [
  "integrasiinteroperabilitas",
  "pengelolaanaplikasi",
  "rekayasaaplikasi",
  "sidebarjabar",
  "smartjabar",
  "sadajabar",
];

const IKI_SUB_CONFIG: Array<{ code: string; item: SimpleSubItem }> = [
  {
    code: "IKI_INTEGRASI",
    item: {
      name: "Integrasi Interoperabilitas",
      key: "integrasiinteroperabilitas",
      icon: Network,
      iconColor: "text-blue-600 bg-blue-50 border border-blue-200/60",
    },
  },
  {
    code: "IKI_PENGELOLAAN",
    item: {
      name: "Pengelolaan Aplikasi",
      key: "pengelolaanaplikasi",
      icon: Layers,
      iconColor: "text-purple-600 bg-purple-50 border border-purple-200/60",
    },
  },
  {
    code: "IKI_REKAYASA",
    item: {
      name: "Rekayasa Aplikasi",
      key: "rekayasaaplikasi",
      icon: Cpu,
      iconColor: "text-cyan-600 bg-cyan-50 border border-cyan-200/60",
    },
  },
  {
    code: "IKI_SIDEBAR",
    item: {
      name: "Sidebar Jabar",
      key: "sidebarjabar",
      icon: LayoutTemplate,
      iconColor: "text-emerald-600 bg-emerald-50 border border-emerald-200/60",
    },
  },
  {
    code: "IKI_SMARTJABAR",
    item: {
      name: "Smart Jabar",
      key: "smartjabar",
      icon: Smartphone,
      iconColor: "text-violet-600 bg-violet-50 border border-violet-200/60",
    },
  },
  {
    code: "IKI_SADAJABAR",
    item: {
      name: "Sada Jabar",
      key: "sadajabar",
      icon: Database,
      iconColor: "text-sky-600 bg-sky-50 border border-sky-200/60",
    },
  },
];

export function buildSmkiSubItems(): SmkiSubItem[] {
  const violet = "text-violet-600 bg-violet-50 border border-violet-200/60";
  const items: SmkiSubItem[] = [
    { kind: "item", name: SMKI_OVERVIEW.label, key: "smki", icon: ShieldCheck, iconColor: violet },
  ];
  for (const group of SMKI_GROUPS) {
    items.push({ kind: "group", label: group.label });
    for (const m of modulesByGroup(group.id)) {
      items.push({
        kind: "item",
        name: m.label,
        key: m.path.replace(/^\//, ""),
        icon: m.icon,
        iconColor: violet,
      });
    }
  }
  return items;
}

export function buildDynamicMenuItems(
  isMounted: boolean,
  hasServicePermission: (code: string) => boolean
): SidebarMenuItem[] {
  if (!isMounted) {
    return [
      {
        type: "single",
        name: "Data Master",
        key: "master",
        icon: Database,
        iconColor: "text-cyan-600 bg-cyan-50 border border-cyan-200/60",
      },
    ];
  }

  const items: SidebarMenuItem[] = [];

  if (hasServicePermission("ADMINISTRASI_SURAT")) {
    items.push({
      type: "single",
      name: "Administrasi Surat",
      key: "administrasisurat",
      icon: FileText,
      iconColor: "text-amber-600 bg-amber-50 border border-amber-200/60",
    });
  }

  if (hasServicePermission("IKI_REPORT")) {
    const subItems = IKI_SUB_CONFIG.filter((cfg) => hasServicePermission(cfg.code)).map(
      (cfg) => cfg.item
    );
    items.push({
      type: "group",
      name: "IKI Report",
      icon: Layers,
      iconColor: "text-purple-600 bg-purple-50 border border-purple-200/60",
      subItems,
    });
  }

  if (hasServicePermission("MANAJEMEN_TUGAS")) {
    items.push({
      type: "single",
      name: "Manajemen Tugas Digital",
      key: "manajementugasdigital",
      icon: Briefcase,
      iconColor: "text-rose-600 bg-rose-50 border border-rose-200/60",
    });
  }

  if (hasServicePermission("MAGANG")) {
    items.push({
      type: "single",
      name: "Magang",
      key: "magang",
      icon: Users,
      iconColor: "text-indigo-600 bg-indigo-50 border border-indigo-200/60",
    });
  }

  if (hasServicePermission("SMKI")) {
    items.push({
      type: "group",
      name: "SMKI",
      icon: ShieldCheck,
      iconColor: "text-violet-600 bg-violet-50 border border-violet-200/60",
      subItems: buildSmkiSubItems(),
    });
  }

  items.push({
    type: "single",
    name: "Data Master",
    key: "master",
    icon: Database,
    iconColor: "text-cyan-600 bg-cyan-50 border border-cyan-200/60",
  });

  return items;
}

export function isSubMenuItemActive(
  subKey: string,
  pathname: string,
  activeSegment: string
): boolean {
  if (subKey === "smki") {
    return pathname === "/smki";
  }
  if (subKey === "daftar-aset-ti") {
    return pathname === "/daftar-aset-ti" || pathname === "/smki/daftar-aset-ti";
  }
  if (subKey.includes("/")) {
    return pathname === `/${subKey}` || pathname.startsWith(`/${subKey}/`);
  }
  return activeSegment === subKey;
}

export function resolveSidebarTargetRoute(key: string): string {
  if (key === "dashboard") return "/dashboard";
  const directKeys = ["administrasisurat", "manajementugasdigital", "smki", "daftar-aset-ti", "master"];
  if (directKeys.includes(key) || key.includes("/")) {
    return `/${key}`;
  }
  return `/${key}/dashboard`;
}
