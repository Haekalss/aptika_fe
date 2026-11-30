import { FileText, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import { LaporanKerusakanStats } from "@/services/api";
import { StatCard } from "../molecules/StatCard";

interface LaporanStatsGridProps {
  stats: LaporanKerusakanStats;
}

export function LaporanStatsGrid({ stats }: LaporanStatsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Laporan"
        value={stats.total}
        subtitle={`${stats.total} laporan tercatat`}
        icon={FileText}
        colorClass="text-slate-600"
        iconBgClass="bg-slate-100"
      />
      <StatCard
        title="Laporan Baru"
        value={stats.baru}
        subtitle={`${stats.baru} perlu ditinjau`}
        icon={AlertTriangle}
        colorClass="text-sky-600"
        iconBgClass="bg-sky-50"
      />
      <StatCard
        title="Sedang Diproses"
        value={stats.diproses}
        subtitle={`${stats.diproses} dalam penanganan`}
        icon={Clock}
        colorClass="text-amber-600"
        iconBgClass="bg-amber-50"
      />
      <StatCard
        title="Selesai"
        value={stats.selesai}
        subtitle={`${stats.selesai} sudah ditangani`}
        icon={CheckCircle2}
        colorClass="text-emerald-600"
        iconBgClass="bg-emerald-50"
      />
    </div>
  );
}
