import React from "react";
import { FileText, Users, Calendar, CheckCircle2 } from "lucide-react";
import { ScreeningKaryawanStats } from "@/services/api";

interface ScreeningKpiCardsProps {
  stats: ScreeningKaryawanStats;
}

export default function ScreeningKpiCards({ stats }: ScreeningKpiCardsProps) {
  const cards = [
    {
      label: "TOTAL SCREENING",
      value: stats.total_screening,
      subtitle: "Data keseluruhan",
      icon: FileText,
      iconBg: "bg-blue-50 dark:bg-blue-950/60 border-blue-200/80 dark:border-blue-800 text-blue-600 dark:text-blue-400",
    },
    {
      label: "KARYAWAN",
      value: stats.total_karyawan,
      subtitle: "Data karyawan outsourcing",
      icon: Users,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "TAHUN PERIODE",
      value: stats.tahun_periode,
      subtitle: "Periode aktif",
      icon: Calendar,
      iconBg: "bg-amber-50 dark:bg-amber-950/60 border-amber-200/80 dark:border-amber-800 text-amber-600 dark:text-amber-400",
    },
    {
      label: "STATUS LENGKAP",
      value: stats.status_lengkap,
      subtitle: "Administrasi lengkap",
      icon: CheckCircle2,
      iconBg: "bg-teal-50 dark:bg-teal-950/60 border-teal-200/80 dark:border-teal-800 text-teal-600 dark:text-teal-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between"
          >
            <div>
              <span className="text-[11px] font-bold tracking-wider text-slate-400 dark:text-slate-400 uppercase">
                {card.label}
              </span>
              <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">
                {card.value}
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-400 mt-0.5 inline-block">
                {card.subtitle}
              </span>
            </div>
            <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${card.iconBg}`}>
              <Icon size={20} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
