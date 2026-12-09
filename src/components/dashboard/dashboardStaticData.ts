import React from "react";
import {
  FileText,
  Layers,
  Briefcase,
  Users,
  ShieldCheck,
  Database,
  MessageSquare,
} from "lucide-react";

export interface ServicePermissionItem {
  service_id: number;
  code: string;
  name: string;
  is_enabled: boolean;
}

export interface BidangMatrixItem {
  bidang_id: number;
  bidang_code: string;
  bidang_name: string;
  services: ServicePermissionItem[];
}

export type WorkbenchDomainKey =
  | "prioritas"
  | "surat"
  | "proyek"
  | "keamanan"
  | "magang";

export interface DashboardWorkItem {
  id: string;
  domain: WorkbenchDomainKey;
  tag: string;
  title: string;
  subtitle: string;
  statusLabel: string;
  statusTone: "navy" | "green" | "amber" | "slate";
  timeLabel: string;
  timestamp: number;
  href: string;
}

export interface DashboardCardItem {
  id: string;
  code: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  iconBg: string;
  cardBorder: string;
  arrowBg: string;
  path: string;
}

export function formatRelativeTimeId(dateInput?: string | Date | null): string {
  if (!dateInput) return "Baru saja";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const ALL_DASHBOARD_CARDS: DashboardCardItem[] = [
  {
    id: "administrasi-surat",
    code: "ADMINISTRASI_SURAT",
    title: "Administrasi Surat",
    desc: "Layanan pengelolaan surat menyurat dan disposisi.",
    icon: React.createElement(FileText, { size: 22, className: "text-white" }),
    iconBg: "bg-blue-500",
    cardBorder: "border-slate-100 hover:border-blue-300 dark:border-slate-800",
    arrowBg: "bg-blue-500 hover:bg-blue-600",
    path: "/administrasisurat",
  },
  {
    id: "manajemen-tugas-digital",
    code: "MANAJEMEN_TUGAS",
    title: "Manajemen Tugas Digital",
    desc: "Monitoring penugasan, alur kerja digital, dan manajemen penyelesaian.",
    icon: React.createElement(Briefcase, { size: 22, className: "text-white" }),
    iconBg: "bg-emerald-500",
    cardBorder: "border-slate-100 hover:border-emerald-300 dark:border-slate-800",
    arrowBg: "bg-emerald-500 hover:bg-emerald-600",
    path: "/manajementugasdigital",
  },
  {
    id: "iki-report",
    code: "IKI_REPORT",
    title: "IKI Report",
    desc: "Rekapitulasi data Indikator Kinerja Individu (Integrasi, Pengelolaan, Rekayasa, dll).",
    icon: React.createElement(Layers, { size: 22, className: "text-white" }),
    iconBg: "bg-rose-500",
    cardBorder: "border-slate-100 hover:border-rose-300 dark:border-slate-800",
    arrowBg: "bg-rose-500 hover:bg-rose-600",
    path: "/integrasiinteroperabilitas/dashboard",
  },
  {
    id: "smki",
    code: "SMKI",
    title: "SMKI",
    desc: "Layanan administrasi dan tata kelola Sistem Manajemen Keamanan Informasi.",
    icon: React.createElement(ShieldCheck, { size: 22, className: "text-white" }),
    iconBg: "bg-violet-500",
    cardBorder: "border-slate-100 hover:border-violet-300 dark:border-slate-800",
    arrowBg: "bg-violet-500 hover:bg-violet-600",
    path: "/smki",
  },
  {
    id: "magang",
    code: "MAGANG",
    title: "Magang",
    desc: "Pengelolaan data peserta magang, presensi, dan administrasi.",
    icon: React.createElement(Users, { size: 22, className: "text-white" }),
    iconBg: "bg-amber-500",
    cardBorder: "border-slate-100 hover:border-amber-300 dark:border-slate-800",
    arrowBg: "bg-amber-500 hover:bg-amber-600",
    path: "/magang/dashboard",
  },
  {
    id: "whatsapp-bot",
    code: "WHATSAPP_BOT",
    title: "WhatsApp Bot & Asisten",
    desc: "Monitoring koneksi Baileys WhatsApp, broadcast agenda otomatis, dan asisten data interaktif.",
    icon: React.createElement(MessageSquare, { size: 22, className: "text-white" }),
    iconBg: "bg-emerald-600",
    cardBorder: "border-slate-100 hover:border-emerald-300 dark:border-slate-800",
    arrowBg: "bg-emerald-600 hover:bg-emerald-700",
    path: "/wa-bot",
  },
  {
    id: "data-master",
    code: "DATA_MASTER",
    title: "Data Master",
    desc: "Sentral referensi data sistem (Kode Rekening, Alat Angkutan, Daftar Pegawai, dan Master NDA).",
    icon: React.createElement(Database, { size: 22, className: "text-white" }),
    iconBg: "bg-cyan-500",
    cardBorder: "border-slate-100 hover:border-cyan-300 dark:border-slate-800",
    arrowBg: "bg-cyan-500 hover:bg-cyan-600",
    path: "/master",
  },
];
