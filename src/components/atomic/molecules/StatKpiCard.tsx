import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/shadcn/skeleton";
import { IconBadge, type IconBadgeTone } from "../atoms/IconBadge";
import { TrendDelta } from "./TrendDelta";

export interface StatKpiCardProps {
  label: string;
  value: number | string;
  caption?: string;
  Icon: LucideIcon;
  tone?: IconBadgeTone;
  /** 8 titik time series; kosong/1 titik => sparkline tidak dirender. */
  sparkline?: number[];
  delta?: number | null;
  deltaCaption?: string;
  loading?: boolean;
  onClick?: () => void;
}

const SPARK_CLS: Record<IconBadgeTone, string> = {
  blue: "text-[#1B3B82]",
  violet: "text-[#6D28D9]",
  green: "text-[#007A42]",
  orange: "text-[#EA580C]",
  navy: "text-[#0E2454]",
};

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return <div className="h-7 w-[72px]" />;

  const width = 72;
  const height = 28;
  const padding = 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const points = values
    .map((value, index) => {
      const x = padding + (index * (width - padding * 2)) / (values.length - 1);
      const y =
        height - padding - ((value - min) / span) * (height - padding * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      className="overflow-visible"
    >
      <polyline
        points={points}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

const CARD_CLS =
  "w-full rounded-shadcn border border-[#DCE4F0] bg-white px-4 py-4 text-left shadow-[0_2px_10px_rgba(14,36,84,0.04)] dark:border-[#243A5E] dark:bg-[#0D1D36]";

/** Molecule: kartu KPI bergaya mockup — ikon kiri, angka, sparkline & delta kanan. */
export function StatKpiCard({
  label,
  value,
  caption,
  Icon,
  tone = "blue",
  sparkline = [],
  delta = null,
  deltaCaption,
  loading = false,
  onClick,
}: StatKpiCardProps) {
  const content = (
    <>
      <div className="flex items-center gap-3">
        <IconBadge Icon={Icon} tone={tone} size="lg" />

        <div className="min-w-0 flex-1">
          {loading ? (
            <Skeleton className="h-8 w-14" />
          ) : (
            <p
              className="text-[26px] font-extrabold leading-none tracking-tight text-[#0E2454] tabular-nums dark:text-white"
              suppressHydrationWarning
            >
              {value}
            </p>
          )}
          <p className="mt-1 truncate text-xs font-semibold text-[#475569] dark:text-slate-300">
            {label}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          {loading ? (
            <Skeleton className="h-7 w-[72px]" />
          ) : (
            <span className={SPARK_CLS[tone]}>
              <Sparkline values={sparkline} />
            </span>
          )}
          {!loading && <TrendDelta value={delta} caption={deltaCaption} />}
        </div>
      </div>

      {caption && (
        <p className="mt-3 text-[11px] font-medium text-[#94A3B8] dark:text-slate-400">
          {caption}
        </p>
      )}
    </>
  );

  if (!onClick) return <div className={CARD_CLS}>{content}</div>;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        CARD_CLS,
        "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1B3B82]/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] focus-visible:ring-offset-2"
      )}
    >
      {content}
    </button>
  );
}
