"use client";

import React from "react";
import {
  FileText,
  Layers,
  Briefcase,
  Users,
  ArrowRight,
  ShieldCheck,
  Database,
  MessageSquare,
} from "lucide-react";
import type { DashboardCardItem } from "./dashboardFeedService";

export const MODULE_ACCENTS: Record<
  string,
  {
    strip: string;
    glow: string;
    border: string;
    text: string;
    soft: string;
    dot: string;
    iconShadow: string;
    Icon: any;
  }
> = {
  "administrasi-surat": {
    strip: "from-blue-600 to-sky-400",
    glow: "hover:shadow-blue-500/20",
    border: "hover:border-blue-200",
    text: "text-blue-600",
    soft: "bg-blue-50 text-blue-700 border-blue-100",
    dot: "bg-blue-500",
    iconShadow: "shadow-blue-500/30",
    Icon: FileText,
  },
  magang: {
    strip: "from-amber-500 to-yellow-400",
    glow: "hover:shadow-amber-500/20",
    border: "hover:border-amber-200",
    text: "text-amber-500",
    soft: "bg-amber-50 text-amber-700 border-amber-100",
    dot: "bg-amber-500",
    iconShadow: "shadow-amber-500/30",
    Icon: Users,
  },
  "manajemen-tugas-digital": {
    strip: "from-emerald-600 to-teal-400",
    glow: "hover:shadow-emerald-500/20",
    border: "hover:border-emerald-200",
    text: "text-emerald-600",
    soft: "bg-emerald-50 text-emerald-700 border-emerald-100",
    dot: "bg-emerald-500",
    iconShadow: "shadow-emerald-500/30",
    Icon: Briefcase,
  },
  "iki-report": {
    strip: "from-rose-600 to-pink-400",
    glow: "hover:shadow-rose-500/20",
    border: "hover:border-rose-200",
    text: "text-rose-600",
    soft: "bg-rose-50 text-rose-700 border-rose-100",
    dot: "bg-rose-500",
    iconShadow: "shadow-rose-500/30",
    Icon: Layers,
  },
  smki: {
    strip: "from-violet-600 to-purple-400",
    glow: "hover:shadow-violet-500/20",
    border: "hover:border-violet-200",
    text: "text-violet-600",
    soft: "bg-violet-50 text-violet-700 border-violet-100",
    dot: "bg-violet-500",
    iconShadow: "shadow-violet-500/30",
    Icon: ShieldCheck,
  },
  "data-master": {
    strip: "from-cyan-600 to-teal-400",
    glow: "hover:shadow-cyan-500/20",
    border: "hover:border-cyan-200",
    text: "text-cyan-600",
    soft: "bg-cyan-50 text-cyan-700 border-cyan-100",
    dot: "bg-cyan-500",
    iconShadow: "shadow-cyan-500/30",
    Icon: Database,
  },
  "whatsapp-bot": {
    strip: "from-emerald-500 to-teal-600",
    glow: "hover:shadow-emerald-500/20",
    border: "hover:border-emerald-200",
    text: "text-emerald-600",
    soft: "bg-emerald-50 text-emerald-700 border-emerald-100",
    dot: "bg-emerald-500",
    iconShadow: "shadow-emerald-500/30",
    Icon: MessageSquare,
  },
};

export function DashboardServiceModulesGrid({
  cards,
  onNavigate,
}: {
  cards: DashboardCardItem[];
  onNavigate: (path: string) => void;
}) {
  return (
    <div className="bg-white/60 dark:bg-[#071733]/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-white/70 dark:border-slate-800">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center flex-shrink-0 shadow-sm">
            <Layers size={22} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
              Modul Service
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
              Akses cepat ke seluruh modul service APTIKA TOOLS
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4.5">
        {cards.map((card) => {
          const accent = MODULE_ACCENTS[card.id] || MODULE_ACCENTS["administrasi-surat"];
          const WatermarkIcon = accent.Icon;
          return (
            <div
              key={card.id}
              onClick={() => onNavigate(card.path)}
              className={`relative overflow-hidden bg-white dark:bg-[#0b1e3d] rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm cursor-pointer hover:-translate-y-1.5 hover:shadow-xl ${accent.glow} ${accent.border} transition-all duration-300 group flex flex-col min-h-[200px]`}
            >
              <div className={`h-1.5 w-full bg-gradient-to-r ${accent.strip}`} />
              <div
                className={`absolute -right-5 -bottom-5 opacity-[0.07] group-hover:opacity-[0.14] group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500 pointer-events-none ${accent.text}`}
              >
                <WatermarkIcon size={118} strokeWidth={1.5} />
              </div>

              <div className="relative flex flex-col flex-1 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br ${accent.strip} shadow-lg ${accent.iconShadow} group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}
                  >
                    {card.icon}
                  </div>
                </div>

                <h3 className="mt-4 text-[15px] font-extrabold text-slate-900 dark:text-white leading-snug">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-[12.5px] text-slate-500 dark:text-slate-300 leading-relaxed mt-1 line-clamp-2">
                  {card.desc}
                </p>

                <div className="flex items-center justify-end mt-auto pt-4">
                  <div
                    className={`h-9 min-w-[36px] px-2.5 group-hover:px-4 rounded-full flex items-center justify-center gap-1.5 bg-gradient-to-r ${accent.strip} text-white shadow-md transition-all duration-300`}
                  >
                    <span className="text-xs font-bold max-w-0 overflow-hidden group-hover:max-w-[60px] transition-all duration-300 whitespace-nowrap">
                      Buka
                    </span>
                    <ArrowRight size={15} className="flex-shrink-0" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
