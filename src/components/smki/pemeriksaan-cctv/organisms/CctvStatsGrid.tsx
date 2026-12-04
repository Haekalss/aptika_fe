import { CheckCircle2, AlertTriangle, ListChecks, Camera } from "lucide-react";

interface CctvStats {
  total_pemeriksaan: number;
  total_cctv: number;
  cctv_berfungsi: number;
  cctv_bermasalah: number;
}

interface CctvStatsGridProps {
  stats: CctvStats;
}

export function CctvStatsGrid({ stats }: CctvStatsGridProps) {
  const statCards = [
    {
      label: "Total Pemeriksaan",
      value: stats.total_pemeriksaan,
      sub: "Sesi pemeriksaan",
      icon: <ListChecks size={22} />,
      wrap: "bg-slate-50 border-slate-200/70 text-slate-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300",
      num: "text-slate-700 dark:text-slate-200",
    },
    {
      label: "CCTV Diperiksa",
      value: stats.total_cctv,
      sub: "Seluruh pemeriksaan",
      icon: <Camera size={22} />,
      wrap: "bg-sky-50 border-sky-200/70 text-sky-600 dark:bg-sky-950/50 dark:border-sky-800/50 dark:text-sky-400",
      num: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "CCTV Berfungsi",
      value: stats.cctv_berfungsi,
      sub: "Kondisi menyala",
      icon: <CheckCircle2 size={22} />,
      wrap: "bg-emerald-50 border-emerald-200/70 text-emerald-600 dark:bg-emerald-950/50 dark:border-emerald-800/50 dark:text-emerald-400",
      num: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "CCTV Bermasalah",
      value: stats.cctv_bermasalah,
      sub: "Mati / rekaman buruk / obstacle",
      icon: <AlertTriangle size={22} />,
      wrap: "bg-red-50 border-red-200/70 text-red-600 dark:bg-red-950/50 dark:border-red-800/50 dark:text-red-400",
      num: "text-red-600 dark:text-red-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((c) => (
        <div
          key={c.label}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">{c.label}</p>
            <h3 className={`text-2xl font-black ${c.num}`}>{c.value}</h3>
            <p className="text-[11px] text-slate-400 mt-1">{c.sub}</p>
          </div>
          <div className={`w-12 h-12 rounded-xl border flex items-center justify-center flex-shrink-0 ${c.wrap}`}>
            {c.icon}
          </div>
        </div>
      ))}
    </div>
  );
}
