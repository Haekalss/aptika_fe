import type { LucideIcon } from "lucide-react";
import { ShieldCheck, ToggleRight, UserCheck, UserX, Users } from "lucide-react";

import type { IconBadgeTone } from "@/components/atomic/atoms/IconBadge";
import type { AdminStats } from "../adminTypes";

export interface AdminKpiCardModel {
  key: string;
  label: string;
  value: number | string;
  caption: string;
  Icon: LucideIcon;
  tone: IconBadgeTone;
  path: string;
}

/**
 * Pure view-model: KPI dashboard admin memakai data `/admin/stats` apa adanya.
 * Tidak ada delta "vs minggu lalu" karena tidak ada snapshot historis.
 */
export function buildAdminKpis(
  stats: AdminStats,
  isSuperAdmin: boolean
): AdminKpiCardModel[] {
  const cards: AdminKpiCardModel[] = [
    {
      key: "total-users",
      label: "Total Pengguna",
      value: stats.total_users,
      caption: "Seluruh akun terdaftar",
      Icon: Users,
      tone: "blue",
      path: "/admin/users",
    },
    {
      key: "active-users",
      label: "Pengguna Aktif",
      value: stats.active_users,
      caption: "Dapat mengakses sistem",
      Icon: UserCheck,
      tone: "green",
      path: "/admin/users",
    },
    {
      key: "admin-count",
      label: "Total Admin",
      value: stats.admin_count,
      caption: "Pengelola unit kerja",
      Icon: ShieldCheck,
      tone: "violet",
      path: "/admin/users",
    },
  ];

  cards.push(
    isSuperAdmin
      ? {
          key: "services",
          label: "Layanan Aktif",
          value: `${stats.active_services}/${stats.total_services}`,
          caption: "Modul lintas bidang",
          Icon: ToggleRight,
          tone: "orange",
          path: "/admin/service-matrix",
        }
      : {
          key: "inactive-users",
          label: "Pengguna Nonaktif",
          value: stats.inactive_users,
          caption: "Akses dinonaktifkan",
          Icon: UserX,
          tone: "orange",
          path: "/admin/users",
        }
  );

  return cards;
}
