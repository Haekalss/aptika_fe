import React from "react";
import {
  CheckCircle2,
  Cpu,
  Shield,
  Lock,
  User,
  Monitor,
  Database,
} from "lucide-react";
import { SmkiFormulirHardening } from "@/services/api";
import { HardeningPrintDocument } from "./HardeningPrintDocument";

export const renderStatusBadge = (status: string) => {
  switch (status) {
    case "Selesai":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Selesai
        </span>
      );
    case "Dalam Proses":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          Proses
        </span>
      );
    case "Menunggu":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Menunggu
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
          Draft
        </span>
      );
  }
};

export const getCategoryIcon = (kategori: string) => {
  switch (kategori) {
    case "Sistem Operasi":
      return <Cpu size={15} className="text-blue-500" />;
    case "Perlindungan Kata Sandi":
      return <Shield size={15} className="text-emerald-500" />;
    case "Perangkat Lunak":
      return <Lock size={15} className="text-indigo-500" />;
    case "Kontrol Akses":
      return <User size={15} className="text-cyan-500" />;
    case "Keamanan Fisik":
      return <Monitor size={15} className="text-amber-500" />;
    case "Penyimpanan":
      return <Database size={15} className="text-purple-500" />;
    default:
      return <CheckCircle2 size={15} className="text-blue-500" />;
  }
};

export const getCategoryNumber = (kategori: string): number => {
  const map: Record<string, number> = {
    "Sistem Operasi": 1,
    "Perlindungan Kata Sandi": 2,
    "Perangkat Lunak": 3,
    "Kontrol Akses": 4,
    "Keamanan Fisik": 5,
    "Penyimpanan": 6,
  };
  return map[kategori] || 1;
};

export const formatTanggalCetak = (tgl: string) => {
  if (!tgl) return "-";
  const d = new Date(tgl);
  const bulan = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
};

export const renderPrintDocument = (doc: SmkiFormulirHardening) => (
  <HardeningPrintDocument doc={doc} />
);
