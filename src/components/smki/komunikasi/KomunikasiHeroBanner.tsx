"use client";

import React from "react";
import { MessageSquare, Building2, FileText } from "lucide-react";

export default function KomunikasiHeroBanner() {
  return (
    <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-8 text-white shadow-sm">
      <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
      <div className="absolute right-36 -top-12 w-48 h-48 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl flex items-start gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0 mt-0.5 backdrop-blur-sm shadow-inner">
            <MessageSquare size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white mb-2">
              Komunikasi Internal & Eksternal
            </h1>
            <p className="text-[13px] sm:text-[14px] text-emerald-50/90 leading-relaxed">
              Kelola pencatatan komunikasi Sistem Manajemen Keamanan Informasi (FR-010/KOM.03.05/SANDIKAMI) sesuai standar SMKI Diskominfo Jawa Barat.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 flex-shrink-0">
          <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/15 text-[13px] font-medium transition-colors hover:bg-white/20">
            <Building2 size={16} className="text-emerald-200" />
            <span>Unit Kerja: <strong className="text-white font-semibold">Bidang Aplikasi Informatika</strong></span>
          </div>
          <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/15 text-[13px] font-medium transition-colors hover:bg-white/20">
            <FileText size={16} className="text-emerald-200" />
            <span>Format Standar: <strong className="text-white font-semibold">FR-010 (PDF & Excel)</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
