import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type IconBadgeTone = "blue" | "violet" | "green" | "orange" | "navy";

const TONE_CLS: Record<IconBadgeTone, string> = {
  blue: "bg-[#EEF3FA] text-[#1B3B82] dark:bg-[#1B3B82]/30 dark:text-[#93C5FD]",
  violet: "bg-[#F3EEFF] text-[#6D28D9] dark:bg-[#1B1640] dark:text-[#C4B5FD]",
  green: "bg-[#E7F6EE] text-[#006B37] dark:bg-emerald-950/40 dark:text-emerald-300",
  orange: "bg-[#FFF3E6] text-[#B45309] dark:bg-amber-950/40 dark:text-amber-300",
  navy: "bg-[#0E2454] text-white dark:bg-[#1B3B82] dark:text-white",
};

const SIZE_CLS = {
  sm: "size-8 [&_svg]:size-4",
  md: "size-10 [&_svg]:size-5",
  lg: "size-12 [&_svg]:size-[22px]",
} as const;

const SHAPE_CLS = {
  circle: "rounded-full",
  rounded: "rounded-xl",
} as const;

export interface IconBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  Icon: LucideIcon;
  tone?: IconBadgeTone;
  size?: keyof typeof SIZE_CLS;
  shape?: keyof typeof SHAPE_CLS;
  /** Jika diisi, badge berperan sebagai gambar bermakna (bukan dekoratif). */
  ariaLabel?: string;
}

/** Atom: lingkaran ikon berwarna untuk KPI, modul, dan tile akses cepat. */
export function IconBadge({
  Icon,
  tone = "blue",
  size = "md",
  shape = "circle",
  ariaLabel,
  className,
  ...rest
}: IconBadgeProps) {
  return (
    <span
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        TONE_CLS[tone],
        SIZE_CLS[size],
        SHAPE_CLS[shape],
        className
      )}
      {...rest}
    >
      <Icon strokeWidth={1.9} />
    </span>
  );
}
