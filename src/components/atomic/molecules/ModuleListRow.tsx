import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { IconBadge, type IconBadgeTone } from "../atoms/IconBadge";
import { ArrowCircleButton } from "../atoms/ArrowCircleButton";

export interface ModuleListRowProps {
  Icon: LucideIcon;
  title: string;
  description?: string;
  onClick: () => void;
  tone?: IconBadgeTone;
  className?: string;
}

/** Molecule: satu baris modul SMKI (ikon, judul, deskripsi, panah). */
export function ModuleListRow({
  Icon,
  title,
  description,
  onClick,
  tone = "violet",
  className,
}: ModuleListRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-3.5 px-1 py-3.5 text-left transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] dark:hover:bg-white/5",
        className
      )}
    >
      <IconBadge Icon={Icon} tone={tone} size="lg" shape="rounded" />

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-extrabold text-[#0F172A] group-hover:text-[#1B3B82] dark:text-white dark:group-hover:text-[#93C5FD]">
          {title}
        </span>
        {description && (
          <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-[#64748B] dark:text-slate-400">
            {description}
          </span>
        )}
      </span>

      <ArrowCircleButton
        label={`Buka ${title}`}
        decorative
        size="sm"
        className="group-hover:border-[#1B3B82] group-hover:bg-[#1B3B82] group-hover:text-white"
      />
    </button>
  );
}
