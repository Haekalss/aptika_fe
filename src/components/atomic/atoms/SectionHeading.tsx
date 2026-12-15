import * as React from "react";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/shadcn/button";

export interface SectionHeadingProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  accentClassName?: string;
  as?: "h2" | "h3";
  className?: string;
}

/** Atom: judul seksi dengan garis aksen biru tua dan tautan aksi opsional. */
export function SectionHeading({
  title,
  description,
  actionLabel,
  onAction,
  accentClassName,
  as = "h2",
  className,
}: SectionHeadingProps) {
  const Heading = as;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "h-6 w-1 shrink-0 rounded-full bg-[#1B3B82]",
            accentClassName
          )}
        />
        <div className="min-w-0">
          <Heading className="text-[15px] font-extrabold leading-tight tracking-tight text-[#0F172A] dark:text-white">
            {title}
          </Heading>
          {description && (
            <p className="mt-0.5 text-[11px] font-medium text-[#526077] dark:text-slate-400">
              {description}
            </p>
          )}
        </div>
      </div>

      {actionLabel && onAction && (
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={onAction}
          className="h-auto p-0 text-xs font-bold text-[#1B3B82] no-underline hover:no-underline dark:text-[#93C5FD]"
        >
          {actionLabel}
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
