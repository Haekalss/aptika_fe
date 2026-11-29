"use client";

import React from "react";
import { Layers, Building2, Lock, Globe, UserCheck } from "lucide-react";

interface DaftarRekamanHeaderProps {
  bidangName?: string;
  stats: {
    total_rekaman: number;
    total_umum: number;
    total_terbatas: number;
    total_pemilik: number;
  };
}

export function DaftarRekamanHeader({ bidangName, stats }: DaftarRekamanHeaderProps) {
  const cards = [
    {
      label: "Total Rekaman",
      value: stats.total_rekaman,
      sub: "Terdaftar di formulir FR-003",
      icon: <Layers size={22} />,
      color: "blue",
    },
    {
      label: "Klasifikasi Umum",
      value: stats.total_umum,
      sub: "Dokumen terbuka & publik",
      icon: <Globe size={22} />,
      color: "emerald",
    },
    {
      label: "Terbatas / Rahasia",
      value: stats.total_terbatas,
      sub: "Dokumen akses khusus",
      icon: <Lock size={22} />,
      color: "purple",
    },
    {
      label: "Pemilik Arsip",
      value: stats.total_pemilik,
      sub: "Seksi & bidang pengelola",
      icon: <UserCheck size={22} />,
      color: "amber",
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
              Formulir Daftar Rekaman
            </h1>
            <p className="text-sm text-emerald-100 leading-relaxed">
              Inventarisasi arsip dokumen dan rekaman informasi SMKI Diskominfo Jawa Barat sesuai ketentuan masa simpan, tingkat klasifikasi keamanan, dan pemilik arsip.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
              <Building2 size={16} className="text-emerald-300" />
              <span>Unit Kerja: <strong className="text-white">{bidangName || "Seksi Sandikami"}</strong></span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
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
