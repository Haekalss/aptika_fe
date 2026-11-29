import React from "react";
import {
  FileText,
  Layers,
  Briefcase,
  Users,
  ShieldCheck,
  UserPlus,
  AlertTriangle,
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

export interface DashboardActivityItem {
  id: string | number;
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  desc: string;
  time: string;
  timestamp?: number;
  status: string;
}

export interface DashboardAnnouncementItem {
  id: number;
  color: string;
  title: string;
  desc: string;
  date: string;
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
  if (diffMin < 60) return `${diffMin} menit yang lalu`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam yang lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} hari yang lalu`;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export const INITIAL_ACTIVITIES: DashboardActivityItem[] = [
  {
    id: 1,
    icon: React.createElement(FileText, { size: 18, className: "text-blue-600" }),
    iconBg: "bg-blue-100 dark:bg-blue-950/60",
    title: "Pengajuan surat masuk baru",
    desc: "Surat resmi dari Dinas Pendidikan terkait permohonan data dan integrasi API.",
    time: "12 menit yang lalu",
    status: "new",
  },
  {
    id: 2,
    icon: React.createElement(Users, { size: 18, className: "text-orange-600" }),
    iconBg: "bg-orange-100 dark:bg-orange-950/60",
    title: "Tugas magang disetujui",
    desc: "Program Magang 2025 - Tahap 2 telah berhasil diverifikasi koordinator.",
    time: "1 jam yang lalu",
    status: "success",
  },
  {
    id: 3,
    icon: React.createElement(Layers, { size: 18, className: "text-purple-600" }),
    iconBg: "bg-purple-100 dark:bg-purple-950/60",
    title: "Laporan IKI diperbarui",
    desc: "Rekapitulasi capaian kinerja individu aparatur bulan Mei 2025 telah diupdate.",
    time: "2 jam yang lalu",
    status: "info",
  },
  {
    id: 4,
    icon: React.createElement(UserPlus, { size: 18, className: "text-emerald-600" }),
    iconBg: "bg-emerald-100 dark:bg-emerald-950/60",
    title: "Pengguna baru terdaftar",
    desc: "Pegawai baru telah berhasil didaftarkan dan diberikan akses layanan.",
    time: "3 jam yang lalu",
    status: "success",
  },
  {
    id: 5,
    icon: React.createElement(AlertTriangle, { size: 18, className: "text-red-500" }),
    iconBg: "bg-red-100 dark:bg-red-950/60",
    title: "Maintenance sistem",
    desc: "Pemeliharaan rutin server terjadwal malam ini pukul 22:00 - 24:00 WIB.",
    time: "4 jam yang lalu",
    status: "warning",
  },
];

export const INITIAL_ANNOUNCEMENTS: DashboardAnnouncementItem[] = [
  {
    id: 1,
    color: "bg-blue-500",
    title: "Update Sistem Versi 2.1.0",
    desc: "Peningkatan performa sistem, optimalisasi database, dan perbaikan tampilan.",
    date: "16 Mei 2025",
  },
  {
    id: 2,
    color: "bg-amber-500",
    title: "Jadwal Maintenance Server",
    desc: "Pemeliharaan server berkala pada 30 Mei 2025 pukul 22:00 WIB.",
    date: "15 Mei 2025",
  },
  {
    id: 3,
    color: "bg-emerald-500",
    title: "Pelatihan Pengguna APTIKA Tools",
    desc: "Sesi pelatihan dan bimbingan alur kerja digital bagi seluruh aparatur unit kerja.",
    date: "13 Mei 2025",
  },
];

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
    desc: "Layanan administrasi dan tata kelola Surat Manajemen Keamanan Informasi.",
    icon: React.createElement(ShieldCheck, { size: 22, className: "text-white" }),
    iconBg: "bg-violet-500",
    cardBorder: "border-slate-100 hover:border-violet-300 dark:border-slate-800",
    arrowBg: "bg-violet-500 hover:bg-violet-600",
    path: "/smki",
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
];
