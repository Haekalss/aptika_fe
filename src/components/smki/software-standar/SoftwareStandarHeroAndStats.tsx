"use client";

import React from "react";
import { Building2, FileText, Layers, Key, Globe, Cpu } from "lucide-react";

interface Props {
  bidangName?: string;
  stats: {
    total_software: number;
    total_lisensi: number;
    total_opensource: number;
    total_inhouse: number;
  };
}

export function SoftwareStandarHeroAndStats({ bidangName, stats }: Props) {
  const kpiCards = [
    {
      label: "Total Software Standar",
      value: stats.total_software,
      sub: "Terdaftar di katalog SMKI",
      icon: <Layers size={22} />,
      color: "blue",
    },
    {
      label: "Lisensi Komersial",
      value: stats.total_lisensi,
      sub: "Berbayar resmi & terverifikasi",
      icon: <Key size={22} />,
      color: "blue",
    },
    {
      label: "Open Source",
      value: stats.total_opensource,
      sub: "Lisensi terbuka & bebas pakai",
      icon: <Globe size={22} />,
      color: "emerald",
    },
    {
      label: "In-House Diskominfo",
      value: stats.total_inhouse,
      sub: "Pengembangan mandiri Jabar",
      icon: <Cpu size={22} />,
      color: "purple",
    },
  ];

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-7 text-white shadow-lg">
        <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
        <div className="absolute right-40 -top-10 w-44 h-44 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
              Manajemen Daftar Software Standar
            </h1>
            <p className="text-sm text-emerald-100 leading-relaxed">
              Inventarisasi dan verifikasi perangkat lunak resmi organisasi untuk menjamin keamanan informasi, kepatuhan lisensi, dan standarisasi operasional di lingkungan Diskominfo Jawa Barat.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
              <Building2 size={16} className="text-emerald-300" />
              <span>
                Unit Kerja: <strong className="text-white">{bidangName || "Semua Bidang"}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
              <FileText size={16} className="text-teal-200" />
              <span>
                Format Export: <strong className="text-teal-100">Microsoft Word (.docx)</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, i) => (
          <div
            key={i}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                {card.label}
              </p>
              <h3 className={`text-2xl font-black text-${card.color}-600 dark:text-${card.color}-400`}>
                {card.value}
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">{card.sub}</p>
            </div>
            <div
              className={`w-12 h-12 rounded-xl bg-${card.color}-50 dark:bg-${card.color}-950/60 border border-${card.color}-200/60 dark:border-${card.color}-800/50 flex items-center justify-center text-${card.color}-600 dark:text-${card.color}-400`}
            >
              {card.icon}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
