"use client";

import * as React from "react";
import { CheckCircle2, FileText, ShieldAlert, TriangleAlert, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import {
  ActivityFeedRow,
  SectionHeading,
} from "@/components/atomic";
import { Card } from "@/components/ui/shadcn/card";
import { Skeleton } from "@/components/ui/shadcn/skeleton";
import type {
  DashboardWorkItem,
  WorkbenchDomainKey,
} from "./dashboardFeedService";

export interface DashboardActivityPanelProps {
  items: DashboardWorkItem[];
  loading?: boolean;
  onNavigate: (path: string) => void;
  onShowAll: () => void;
  showAllLabel?: string;
}

const DOMAIN_STYLE: Record<
  WorkbenchDomainKey,
  { Icon: LucideIcon; iconBg: string; badgeCls: string }
> = {
  prioritas: {
    Icon: TriangleAlert,
    iconBg: "bg-[#FEF3C7] text-[#B45309]",
    badgeCls: "bg-[#FEF3C7] text-[#92400E]",
  },
  surat: {
    Icon: FileText,
    iconBg: "bg-[#EEF3FA] text-[#1B3B82]",
    badgeCls: "bg-[#EEF3FA] text-[#0E2454]",
  },
  proyek: {
    Icon: CheckCircle2,
    iconBg: "bg-[#F3EEFF] text-[#6D28D9]",
    badgeCls: "bg-[#F3EEFF] text-[#6D28D9]",
  },
  keamanan: {
    Icon: ShieldAlert,
    iconBg: "bg-[#E7F6EE] text-[#006B37]",
    badgeCls: "bg-[#E7F6EE] text-[#006B37]",
  },
  magang: {
    Icon: Users,
    iconBg: "bg-[#FFF3E6] text-[#B45309]",
    badgeCls: "bg-[#E7F6EE] text-[#006B37]",
  },
};

/** Organism: daftar aktivitas terbaru lintas domain, diurut dari yang terbaru. */
export function DashboardActivityPanel({
  items,
  loading = false,
  onNavigate,
  onShowAll,
  showAllLabel = "Lihat Semua",
}: DashboardActivityPanelProps) {
  return (
    <Card className="h-full">
      <div className="border-b border-[#F1F5F9] px-5 py-4 dark:border-[#243A5E]">
        <SectionHeading
          title="Aktivitas Terbaru"
          actionLabel={showAllLabel}
          onAction={onShowAll}
        />
      </div>

      {loading ? (
        <div className="space-y-4 p-5" role="status" aria-live="polite">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-3.5">
              <Skeleton className="size-9 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-2.5 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-bold text-[#0F172A] dark:text-white">
            Belum ada aktivitas terbaru
          </p>
          <p className="mx-auto mt-1 max-w-xs text-xs text-[#64748B]">
            Aktivitas surat, tugas, magang, dan keamanan akan muncul di sini.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#F1F5F9] dark:divide-[#243A5E]">
          {items.map((item) => {
            const style = DOMAIN_STYLE[item.domain];
            return (
              <ActivityFeedRow
                key={item.id}
                icon={React.createElement(style.Icon, {
                  size: 16,
                  "aria-hidden": true,
                })}
                iconBg={style.iconBg}
                title={item.title}
                desc={item.subtitle}
                time={item.timeLabel}
                badgeLabel={item.tag}
                badgeCls={style.badgeCls}
                onClick={() => onNavigate(item.href)}
              />
            );
          })}
        </ul>
      )}
    </Card>
  );
}
