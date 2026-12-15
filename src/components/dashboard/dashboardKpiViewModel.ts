import type { LucideIcon } from "lucide-react";
import { CalendarClock, CheckCircle2, FileText, Users } from "lucide-react";

import type { IconBadgeTone } from "@/components/atomic/atoms/IconBadge";
import type {
  DashboardDomainCounts,
  WeeklyActivityPoint,
} from "./dashboardFeedService";

export interface DashboardKpiCardViewModel {
  key: string;
  label: string;
  value: number;
  caption: string;
  Icon: LucideIcon;
  tone: IconBadgeTone;
  sparkline: number[];
  /** Persentase; null bila tidak ada baseline (ditampilkan sebagai "—"). */
  delta: number | null;
  path: string;
}

type SeriesKey = "suratRfc" | "tugasMagang" | "keamanan";

const toSeries = (
  series: WeeklyActivityPoint[],
  key: SeriesKey
): number[] => series.map((point) => point[key]);

function toDelta(
  series: WeeklyActivityPoint[],
  key: SeriesKey
): number | null {
  if (series.length < 2) return null;
  const previous = series[series.length - 2][key];
  const latest = series[series.length - 1][key];
  if (!previous || previous <= 0) return null;
  return ((latest - previous) / previous) * 100;
}

/**
 * Pure view-model: mengubah data feed yang sudah ada menjadi 4 kartu KPI.
 * Tidak ada angka dummy — semua value & delta berasal dari `counts`/`weeklySeries`.
 */
export function buildDashboardKpis(
  counts: DashboardDomainCounts,
  weeklySeries: WeeklyActivityPoint[]
): DashboardKpiCardViewModel[] {
  return [
    {
      key: "surat",
      label: "Permintaan Baru",
      value: counts.surat,
      caption: "Nota dinas, SPD & RFC",
      Icon: FileText,
      tone: "blue",
      sparkline: toSeries(weeklySeries, "suratRfc"),
      delta: toDelta(weeklySeries, "suratRfc"),
      path: "/administrasisurat",
    },
    {
      key: "proyek",
      label: "Tugas Aktif",
      value: counts.proyek,
      caption: "Proyek & penugasan tim digital",
      Icon: CheckCircle2,
      tone: "violet",
      sparkline: toSeries(weeklySeries, "tugasMagang"),
      delta: toDelta(weeklySeries, "tugasMagang"),
      path: "/manajementugasdigital",
    },
    {
      key: "magang",
      label: "Magang Aktif",
      value: counts.magangAktif,
      caption:
        counts.magang > 0
          ? `Dari ${counts.magang} peserta terdaftar`
          : "Peserta magang aktif",
      Icon: Users,
      tone: "green",
      sparkline: toSeries(weeklySeries, "tugasMagang"),
      delta: toDelta(weeklySeries, "tugasMagang"),
      path: "/magang/dashboard",
    },
    {
      key: "keamanan",
      label: "Advis Keamanan",
      value: counts.keamanan,
      caption: "Hasil pentest & kerentanan",
      Icon: CalendarClock,
      tone: "orange",
      sparkline: toSeries(weeklySeries, "keamanan"),
      delta: toDelta(weeklySeries, "keamanan"),
      path: "/administrasisurat",
    },
  ];
}
