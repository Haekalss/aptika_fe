import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  ClipboardList,
  FileText,
  ShieldCheck,
  ToggleRight,
  Users,
} from "lucide-react";

import type { IconBadgeTone } from "@/components/atomic/atoms/IconBadge";

export interface AdminQuickAccessItem {
  id: string;
  label: string;
  path: string;
  Icon: LucideIcon;
  tone: IconBadgeTone;
  desc: string;
  /** Hanya tampil untuk Super Admin. */
  superAdminOnly?: boolean;
  /** Modul layanan yang harus diizinkan (untuk Admin Bidang). */
  serviceCode?: string;
  /** Tab tujuan pada halaman admin. */
  queryTab?: string;
}

/** Katalog Quick Access admin — satu source of truth untuk hero & panel. */
export const ADMIN_QUICK_ACCESS: AdminQuickAccessItem[] = [
  {
    id: "audit-log",
    label: "Audit Log",
    path: "/admin/dashboard?tab=audit",
    Icon: ClipboardList,
    tone: "blue",
    desc: "Riwayat aktivitas administrator sistem",
    superAdminOnly: true,
    queryTab: "audit",
  },
  {
    id: "pengguna",
    label: "Pengguna",
    path: "/admin/users",
    Icon: Users,
    tone: "violet",
    desc: "Kelola akun pegawai dan peran akses",
  },
  {
    id: "matriks",
    label: "Matriks",
    path: "/admin/service-matrix",
    Icon: ToggleRight,
    tone: "navy",
    desc: "Konfigurasi hak akses layanan per bidang",
    superAdminOnly: true,
  },
  {
    id: "surat",
    label: "Surat",
    path: "/administrasisurat",
    Icon: FileText,
    tone: "green",
    desc: "Administrasi surat menyurat dan disposisi",
    serviceCode: "ADMINISTRASI_SURAT",
  },
  {
    id: "iki-report",
    label: "KI Report",
    path: "/integrasiinteroperabilitas/dashboard",
    Icon: BarChart3,
    tone: "orange",
    desc: "Rekapitulasi indikator kinerja individu",
    serviceCode: "IKI_REPORT",
  },
  {
    id: "smki",
    label: "SMKI",
    path: "/smki",
    Icon: ShieldCheck,
    tone: "blue",
    desc: "Sistem Manajemen Keamanan Informasi",
    serviceCode: "SMKI",
  },
];

export interface AdminQuickAccessFilter {
  isSuperAdmin: boolean;
  hasServicePermission: (code: string) => boolean;
}

/** Filter katalog sesuai role & izin layanan user yang sedang login. */
export function resolveAdminQuickAccessItems({
  isSuperAdmin,
  hasServicePermission,
}: AdminQuickAccessFilter): AdminQuickAccessItem[] {
  return ADMIN_QUICK_ACCESS.filter((item) => {
    if (item.superAdminOnly && !isSuperAdmin) return false;
    if (item.serviceCode && !hasServicePermission(item.serviceCode)) return false;
    return true;
  });
}
