"use client";

import * as React from "react";
import { ShieldCheck } from "lucide-react";

import {
  ArrowCircleButton,
  InfoPentingItem,
  SectionHeading,
} from "@/components/atomic";
import { Card } from "@/components/ui/shadcn/card";
import type {
  SmkiInfoPentingItem,
  SMKI_INFO_BANNER,
} from "./infoPenting";

export interface SmkiImportantInfoPanelProps {
  items: SmkiInfoPentingItem[];
  banner: typeof SMKI_INFO_BANNER;
  onNavigate: (path: string) => void;
}

/** Organism: panel Informasi Penting + kartu ajakan Pantau SMKI. */
export function SmkiImportantInfoPanel({
  items,
  banner,
  onNavigate,
}: SmkiImportantInfoPanelProps) {
  const [expanded, setExpanded] = React.useState(false);
  const visible = expanded ? items : items.slice(0, 3);

  return (
    <Card className="h-full">
      <div className="border-b border-[#F1F5F9] px-5 py-4 dark:border-[#243A5E]">
        <SectionHeading
          title="Informasi Penting"
          actionLabel={expanded ? "Tampilkan Sedikit" : "Lihat Semua"}
          onAction={() => setExpanded((value) => !value)}
        />
      </div>

      <ul className="divide-y divide-[#F1F5F9] px-3 dark:divide-[#243A5E]">
        {visible.map((item) => (
          <li key={item.id}>
            <InfoPentingItem
              title={item.title}
              time={item.time}
              tone={item.tone}
              onClick={() => onNavigate(item.path)}
            />
          </li>
        ))}
      </ul>

      <div className="p-4">
        <div className="rounded-xl bg-[#F3EEFF] p-4 dark:bg-[#1B1640]">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#6D28D9] shadow-sm dark:bg-[#2D2263] dark:text-[#C4B5FD]">
              <ShieldCheck aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#0E2454] dark:text-white">
                {banner.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#64748B] dark:text-slate-300">
                {banner.description}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
              Keamanan informasi terpadu
            </span>
            <ArrowCircleButton
              label={banner.ctaLabel}
              size="sm"
              onClick={() => onNavigate(banner.ctaPath)}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
