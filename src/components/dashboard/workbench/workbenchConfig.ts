import type * as React from "react";
import {
  AlertTriangle,
  Briefcase,
  FileText,
  ShieldCheck,
  Users,
} from "lucide-react";

import type { WorkbenchDomainKey } from "../dashboardFeedService";

export const STATUS_TONE_CLS: Record<
  "navy" | "green" | "amber" | "slate",
  string
> = {
  navy: "bg-[#EEF3FA] text-[#0E2454]",
  green: "bg-[#E7F6EE] text-[#006B37]",
  amber: "bg-[#FEF3C7] text-[#92400E]",
  slate: "bg-[#F1F5F9] text-[#475569]",
};

export interface DomainMeta {
  key: WorkbenchDomainKey;
  label: string;
  emptyTitle: string;
  emptyDesc: string;
  ctaLabel?: string;
  ctaPath?: string;
  Icon: React.ElementType;
}

export const DOMAIN_TABS: DomainMeta[] = [
  {
    key: "prioritas",
    label: "Perlu Tindakan",
    emptyTitle: "Semua prioritas terkendali",
    emptyDesc:
      "Tidak ada advis kerentanan, draf pentest, pengajuan RFC, atau proyek mendesak saat ini.",
    Icon: AlertTriangle,
  },
  {
    key: "surat",
    label: "Surat & RFC",
    emptyTitle: "Belum ada dokumen surat atau RFC",
    emptyDesc:
      "Nota dinas, SPD, dan pengajuan perubahan TI terbaru akan tampil di sini.",
    ctaLabel: "Buka Administrasi Surat",
    ctaPath: "/administrasisurat",
    Icon: FileText,
  },
  {
    key: "proyek",
    label: "Proyek",
    emptyTitle: "Belum ada papan proyek tercatat",
    emptyDesc:
      "Daftar proyek berjalan dan penugasan tim digital akan muncul di sini.",
    ctaLabel: "Buka Manajemen Tugas Digital",
    ctaPath: "/manajementugasdigital",
    Icon: Briefcase,
  },
  {
    key: "keamanan",
    label: "Keamanan",
    emptyTitle: "Belum ada laporan pengujian atau advis",
    emptyDesc:
      "Hasil pentest dan pemberitahuan kerentanan keamanan akan tampil di sini.",
    ctaLabel: "Buka Layanan SMKI",
    ctaPath: "/smki",
    Icon: ShieldCheck,
  },
  {
    key: "magang",
    label: "Magang",
    emptyTitle: "Belum ada data peserta magang",
    emptyDesc:
      "Peserta yang sedang aktif maupun baru terdaftar akan muncul di sini.",
    ctaLabel: "Buka Layanan Magang",
    ctaPath: "/magang/dashboard",
    Icon: Users,
  },
];
