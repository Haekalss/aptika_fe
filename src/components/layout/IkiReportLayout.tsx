"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { TrendingUp } from "lucide-react";
import { ModuleSubpageBanner } from "@/components/atomic";
import { ModuleWorkspaceShell } from "@/components/layout/ModuleWorkspaceShell";
import {
  IKI_REPORT_NAV,
  isChildNavItemActive,
  type ModuleChildMenuItem,
} from "@/components/dashboard/moduleNavConfig";

const IKI_CHILD_ITEMS = IKI_REPORT_NAV.children.filter(
  (c): c is ModuleChildMenuItem => c.kind !== "group"
);

interface IkiReportLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function IkiReportLayout({
  title,
  subtitle,
  children,
}: IkiReportLayoutProps) {
  const pathname = usePathname() || "";
  const activeItem =
    IKI_CHILD_ITEMS.find((item) => isChildNavItemActive(item, pathname)) ||
    IKI_CHILD_ITEMS[0];
  const BannerIcon = activeItem?.Icon || TrendingUp;

  return (
    <ModuleWorkspaceShell title={title} subtitle={subtitle}>
      <style>{`
        .iki-report-content > div {
          padding: 0 !important;
        }
      `}</style>

      <div className="flex flex-col gap-5 pb-8 font-sans">
        <ModuleSubpageBanner
          eyebrow="Rekapitulasi Indikator Kinerja Individu (IKI)"
          eyebrowColorCls="text-[#FDE68A]"
          title={title}
          desc={subtitle}
          gradientCls="from-[#0E2454] via-[#1B3B82] to-[#B45309]"
          Icon={BannerIcon}
        />

        <div className="iki-report-content">{children}</div>
      </div>
    </ModuleWorkspaceShell>
  );
}
