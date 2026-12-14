import * as React from "react";

import { cn } from "@/lib/utils";

export type InfoPentingTone = "blue" | "violet" | "green";

export interface InfoPentingItemProps {
  title: string;
  time: string;
  tone?: InfoPentingTone;
  onClick?: () => void;
  className?: string;
}

const DOT_CLS: Record<InfoPentingTone, string> = {
  blue: "bg-[#2563EB]",
  violet: "bg-[#6D28D9]",
  green: "bg-[#059669]",
};

/** Molecule: satu entri "Informasi Penting" dengan titik warna dan waktu relatif. */
export function InfoPentingItem({
  title,
  time,
  tone = "blue",
  onClick,
  className,
}: InfoPentingItemProps) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn("mt-1.5 size-2 shrink-0 rounded-full", DOT_CLS[tone])}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-bold leading-snug text-[#0F172A] dark:text-white">
          {title}
        </span>
        <span className="mt-0.5 block text-[11px] font-medium text-[#94A3B8]">
          {time}
        </span>
      </span>
    </>
  );

  const classes = cn("flex w-full items-start gap-3 px-1 py-3.5 text-left", className);

  if (!onClick) return <div className={classes}>{content}</div>;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        classes,
        "cursor-pointer transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] dark:hover:bg-white/5"
      )}
    >
      {content}
    </button>
  );
}
