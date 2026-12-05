"use client";

import React from "react";
import { FileText, Briefcase, Users, ShieldCheck } from "lucide-react";
import { KpiMetricCard } from "@/components/atomic";
import type { DashboardKpiCounts } from "./dashboardFeedService";

interface DashboardKpiRowProps {
  counts: DashboardKpiCounts;
  onNavigate: (path: string) => void;
}

export function DashboardKpiRow({ counts, onNavigate }: DashboardKpiRowProps) {
  const items = [
    {
      label: "Nota Dinas & RFC",
      value: counts.suratDanRfc,
      path: "/administrasisurat",
      surface: "bg-gradient-to-br from-[#1B3B82] to-[#0E2454]",
      ring: "focus-visible:ring-[#1B3B82]",
      Icon: FileText,
    },
    {
      label: "Tugas & Proyek",
      value: counts.tugasDigital,
      path: "/manajementugasdigital",
      surface: "bg-gradient-to-br from-[#2563EB] to-[#1D4ED8]",
      ring: "focus-visible:ring-[#2563EB]",
      Icon: Briefcase,
    },
    {
      label: "Peserta Magang",
      value: counts.pesertaMagang,
      path: "/magang",
      surface: "bg-gradient-to-br from-[#007A42] to-[#005930]",
      ring: "focus-visible:ring-[#007A42]",
      Icon: Users,
    },
    {
      label: "Laporan SMKI",
      value: counts.keamananSmki,
      path: "/smki",
      surface: "bg-gradient-to-br from-[#B45309] to-[#8C3D06]",
      ring: "focus-visible:ring-[#B45309]",
      Icon: ShieldCheck,
    },
  ];

  return (
    <section
      aria-label="Ringkasan Data Sistem"
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {items.map((item) => (
        <KpiMetricCard
          key={item.label}
          label={item.label}
          value={item.value}
          surface={item.surface}
          ring={item.ring}
          Icon={item.Icon}
          onClick={() => onNavigate(item.path)}
        />
      ))}
    </section>
  );
}
