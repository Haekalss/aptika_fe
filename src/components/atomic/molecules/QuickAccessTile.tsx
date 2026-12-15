import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { IconBadge, type IconBadgeTone } from "../atoms/IconBadge";

export interface QuickAccessTileProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  Icon: LucideIcon;
  label: string;
  tone?: IconBadgeTone;
}

/** Molecule: tile akses cepat dua baris di dashboard. */
export const QuickAccessTile = React.forwardRef<
  HTMLButtonElement,
  QuickAccessTileProps
>(({ Icon, label, tone = "blue", className, type = "button", ...rest }, ref) => {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-shadcn border border-[#E2E8F0] bg-white px-2 py-3 text-center shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1B3B82]/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] focus-visible:ring-offset-2 dark:border-[#243A5E] dark:bg-[#0D1D36]",
        className
      )}
      {...rest}
    >
      <IconBadge Icon={Icon} tone={tone} size="md" shape="rounded" />
      <span className="text-[12px] font-semibold leading-tight text-[#0F172A] dark:text-white">
        {label}
      </span>
    </button>
  );
});
QuickAccessTile.displayName = "QuickAccessTile";
