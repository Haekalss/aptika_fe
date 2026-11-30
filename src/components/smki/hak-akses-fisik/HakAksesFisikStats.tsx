"use client";

import React from "react";

interface Props {
  stats: {
    total: number;
    hari_ini: number;
    dihapus: number;
  };
}

export function HakAksesFisikStats({ stats }: Props) {
  return (
    <>
      {/* 1. Hero Banner Emerald Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 p-6 md:p-8 text-white shadow-xl shadow-emerald-950/10">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-white">
              Formulir Hak Akses Fisik (FR-019)
            </h1>
            <p className="text-xs md:text-sm text-emerald-100/90 leading-relaxed font-medium">
              Kelola data pengajuan dan izin hak akses fisik ruangan terbatas sesuai formulir FR-019 SMKI dengan mudah dan terstruktur.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-[11px] font-bold bg-white/15 text-white backdrop-blur-md border border-white/20">
              Unit Kerja: Bidang Aplikasi Informatika
            </span>
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-[11px] font-bold bg-white/15 text-white backdrop-blur-md border border-white/20">
              Format Export: Microsoft Word (.docx) / PDF
            </span>
          </div>
        </div>

        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* 2. Three Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            TOTAL DATA
          </span>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white">
              {stats.total}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Pengajuan tersimpan
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            DATA HARI INI
          </span>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white">
              {stats.hari_ini}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Status Pending
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            DATA DIHAPUS
          </span>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white">
              {stats.dihapus}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Dalam periode ini
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
