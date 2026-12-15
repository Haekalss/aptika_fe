"use client";

import * as React from "react";
import {
  CheckCircle2,
  FileText,
  Grid2x2,
  LifeBuoy,
  TrendingUp,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import {
  QuickAccessTile,
  SectionHeading,
  type IconBadgeTone,
} from "@/components/atomic";
import { Card } from "@/components/ui/shadcn/card";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/shadcn/popover";
import type { DashboardCardItem } from "./dashboardFeedService";

export interface DashboardQuickAccessPanelProps {
  cards: DashboardCardItem[];
  onNavigate: (path: string) => void;
}

const PRIMARY_TILES: Array<{
  code: string;
  label: string;
  Icon: LucideIcon;
  tone: IconBadgeTone;
}> = [
  { code: "ADMINISTRASI_SURAT", label: "Surat", Icon: FileText, tone: "blue" },
  {
    code: "MANAJEMEN_TUGAS",
    label: "Tugas",
    Icon: CheckCircle2,
    tone: "violet",
  },
  { code: "MAGANG", label: "Magang", Icon: Users, tone: "green" },
  { code: "IKI_REPORT", label: "Report", Icon: TrendingUp, tone: "orange" },
];

/** Organism: akses cepat ke modul yang diizinkan + popout bantuan mini. */
export function DashboardQuickAccessPanel({
  cards,
  onNavigate,
}: DashboardQuickAccessPanelProps) {
  const primaryTiles = PRIMARY_TILES.map((tile) => ({
    ...tile,
    card: cards.find((card) => card.code === tile.code),
  })).filter((tile) => Boolean(tile.card));

  const remaining = cards.filter(
    (card) => !PRIMARY_TILES.some((tile) => tile.code === card.code)
  );

  return (
    <Card className="h-full">
      <div className="border-b border-[#F1F5F9] px-5 py-4 dark:border-[#243A5E]">
        <SectionHeading
          title="Quick Access"
          description="Akses modul yang sering digunakan"
        />
      </div>

      <div className="p-5">
        <div className="grid grid-cols-3 gap-2.5">
          {primaryTiles.map((tile) => (
            <QuickAccessTile
              key={tile.code}
              Icon={tile.Icon}
              label={tile.label}
              tone={tile.tone}
              onClick={() => onNavigate(tile.card!.path)}
            />
          ))}

          {remaining.length > 0 && (
            <Popover>
              <PopoverTrigger asChild>
                <QuickAccessTile
                  Icon={Grid2x2}
                  label="Lainnya"
                  tone="navy"
                  aria-label="Buka modul lainnya"
                />
              </PopoverTrigger>
              <PopoverContent
                side="bottom"
                align="end"
                collisionPadding={12}
                className="w-56 p-2"
              >
                <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  Modul lain
                </p>
                <ul className="max-h-56 overflow-y-auto">
                  {remaining.map((card) => (
                    <li key={card.id}>
                      <PopoverClose asChild>
                        <button
                          type="button"
                          onClick={() => onNavigate(card.path)}
                          className="w-full rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] dark:text-white dark:hover:bg-white/10"
                        >
                          {card.title}
                        </button>
                      </PopoverClose>
                    </li>
                  ))}
                </ul>
              </PopoverContent>
            </Popover>
          )}

          <Popover>
            <PopoverTrigger asChild>
              <QuickAccessTile
                Icon={LifeBuoy}
                label="Bantuan"
                tone="blue"
                aria-label="Buka bantuan"
              />
            </PopoverTrigger>
            <PopoverContent
              side="bottom"
              align="end"
              collisionPadding={12}
              className="w-60 p-3"
            >
              <p className="text-[13px] font-bold text-[#0E2454] dark:text-white">
                Butuh Bantuan?
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#64748B] dark:text-slate-300">
                Hubungi tim support APTIKA Tools melalui kanal internal
                Diskominfo Provinsi Jawa Barat.
              </p>
              <PopoverClose asChild>
                <button
                  type="button"
                  className="mt-2 min-h-[32px] rounded-lg bg-[#0E2454] px-3 text-[11px] font-bold text-white transition-colors hover:bg-[#1B3B82] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] focus-visible:ring-offset-2"
                >
                  Tutup
                </button>
              </PopoverClose>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </Card>
  );
}
