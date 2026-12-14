"use client";

import * as React from "react";
import {
  ClipboardList,
  FileText,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ActivityFeedRow, SectionHeading } from "@/components/atomic";
import { formatRelativeTimeId } from "@/components/dashboard/dashboardStaticData";
import { Card } from "@/components/ui/shadcn/card";
import { Skeleton } from "@/components/ui/shadcn/skeleton";
import type { AdminAuditEntry } from "../adminTypes";

export interface AdminActivityPanelProps {
  logs: AdminAuditEntry[];
  loading?: boolean;
  onNavigate: (path: string) => void;
  onShowAll: () => void;
  showAllLabel?: string;
}

const ACTION_STYLE: Record<
  string,
  { Icon: LucideIcon; iconBg: string; badgeCls: string; label: string }
> = {
  create: {
    Icon: Plus,
    iconBg: "bg-[#E7F6EE] text-[#006B37]",
    badgeCls: "bg-[#E7F6EE] text-[#006B37]",
    label: "CREATE",
  },
  update: {
    Icon: Pencil,
    iconBg: "bg-[#EEF3FA] text-[#1B3B82]",
    badgeCls: "bg-[#EEF3FA] text-[#0E2454]",
    label: "UPDATE",
  },
  delete: {
    Icon: Trash2,
    iconBg: "bg-[#FEF2F2] text-[#B91C1C]",
    badgeCls: "bg-[#FEF2F2] text-[#B91C1C]",
    label: "DELETE",
  },
  toggle: {
    Icon: ShieldCheck,
    iconBg: "bg-[#F3E8FF] text-[#6B21A8]",
    badgeCls: "bg-[#F3E8FF] text-[#6B21A8]",
    label: "TOGGLE",
  },
  reset_password: {
    Icon: KeyRound,
    iconBg: "bg-[#FEF3C7] text-[#92400E]",
    badgeCls: "bg-[#FEF3C7] text-[#92400E]",
    label: "RESET PASSWORD",
  },
  impersonate: {
    Icon: ClipboardList,
    iconBg: "bg-[#E0F2FE] text-[#075985]",
    badgeCls: "bg-[#E0F2FE] text-[#075985]",
    label: "IMPERSONATE",
  },
  force_logout: {
    Icon: LogOut,
    iconBg: "bg-[#FFEDD5] text-[#9A3412]",
    badgeCls: "bg-[#FFEDD5] text-[#9A3412]",
    label: "FORCE LOGOUT",
  },
};

const FALLBACK_STYLE = {
  Icon: FileText,
  iconBg: "bg-[#EEF3FA] text-[#1B3B82]",
  badgeCls: "bg-[#EEF3FA] text-[#0E2454]",
  label: "AKSI",
};

/** Organism: daftar aktivitas administrator terbaru dari audit log. */
export function AdminActivityPanel({
  logs,
  loading = false,
  onNavigate,
  onShowAll,
  showAllLabel = "Lihat Semua",
}: AdminActivityPanelProps) {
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
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-3.5">
              <Skeleton className="size-9 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-2.5 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-[#EEF3FA] text-[#1B3B82] dark:bg-[#1B3B82]/30 dark:text-[#93C5FD]">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <p className="text-sm font-extrabold text-[#0F172A] dark:text-white">
            Belum ada riwayat aktivitas
          </p>
          <p className="mx-auto mt-1 max-w-xs text-xs text-[#64748B]">
            Aktivitas perubahan sistem oleh administrator akan tercatat
            otomatis di sini.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#F1F5F9] dark:divide-[#243A5E]">
          {logs.slice(0, 5).map((log) => {
            const style = ACTION_STYLE[log.action] ?? FALLBACK_STYLE;
            return (
              <ActivityFeedRow
                key={log.id}
                icon={<style.Icon size={16} aria-hidden="true" />}
                iconBg={style.iconBg}
                title={log.causer?.name ?? "Administrator"}
                desc={log.description}
                time={formatRelativeTimeId(log.created_at)}
                badgeLabel={style.label}
                badgeCls={style.badgeCls}
                onClick={() => onNavigate("/admin/dashboard?tab=audit")}
              />
            );
          })}
        </ul>
      )}
    </Card>
  );
}
