import * as React from "react";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

export interface ArrowCircleButtonProps {
  /** Dipakai sebagai aria-label saat tombol interaktif. */
  label: string;
  onClick?: () => void;
  /** Render span dekoratif saat seluruh baris induk sudah bisa diklik. */
  decorative?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const BASE_CLS =
  "inline-flex shrink-0 items-center justify-center rounded-full border border-[#DCE4F0] bg-white text-[#1B3B82] dark:border-[#243A5E] dark:bg-[#0D1D36] dark:text-[#93C5FD]";

const SIZE_CLS = {
  sm: "size-8 [&_svg]:size-4",
  md: "size-9 [&_svg]:size-4",
} as const;

/** Atom: panah melingkar, interaktif atau dekoratif. */
export function ArrowCircleButton({
  label,
  onClick,
  decorative = false,
  size = "md",
  className,
}: ArrowCircleButtonProps) {
  const classes = cn(BASE_CLS, SIZE_CLS[size], className);

  if (decorative) {
    return (
      <span aria-hidden="true" className={cn(classes, "pointer-events-none")}>
        <ArrowRight />
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        classes,
        "cursor-pointer transition-colors hover:border-[#1B3B82] hover:bg-[#1B3B82] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] focus-visible:ring-offset-2"
      )}
    >
      <ArrowRight />
    </button>
  );
}
