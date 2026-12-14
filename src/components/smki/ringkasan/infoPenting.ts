import type { InfoPentingTone } from "@/components/atomic/molecules/InfoPentingItem";

export interface SmkiInfoPentingItem {
  id: string;
  title: string;
  time: string;
  tone: InfoPentingTone;
  path: string;
}

/**
 * Data statis sementara untuk panel "Informasi Penting".
 * Nanti cukup ganti file ini saat backend menyediakan endpoint pengumuman.
 */
export const SMKI_INFO_PENTING: SmkiInfoPentingItem[] = [
  {
    id: "kebijakan",
    title: "Update Kebijakan Keamanan Informasi",
    time: "2 hari yang lalu",
    tone: "blue",
    path: "/smki/evaluasi-kepatuhan",
  },
  {
    id: "jadwal-audit",
    title: "Jadwal Audit SMKI 2026",
    time: "5 hari yang lalu",
    tone: "violet",
    path: "/smki/rencana-audit",
  },
  {
    id: "panduan",
    title: "Panduan Penggunaan Modul SMKI",
    time: "1 minggu yang lalu",
    tone: "green",
    path: "/smki",
  },
  {
    id: "hardening",
    title: "Pembaruan Checklist Hardening 2026",
    time: "2 minggu yang lalu",
    tone: "blue",
    path: "/smki/formulir-hardening",
  },
  {
    id: "review-akses",
    title: "Review Hak Akses Triwulan Berjalan",
    time: "3 minggu yang lalu",
    tone: "violet",
    path: "/smki/review-hak-akses",
  },
];

export const SMKI_INFO_BANNER = {
  title: "Perlindungan berlapis",
  description: "Kelola kepantauan dan risiko keamanan dalam satu tempat.",
  ctaLabel: "Pantau SMKI",
  ctaPath: "/smki/risk-register",
} as const;
