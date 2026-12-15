import * as React from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/shadcn/button";
import { AdminHeroSurface } from "../atoms/AdminHeroSurface";

export interface AdminPageHeaderProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
  actionLoading?: boolean;
}

/** Molecule: header halaman admin dengan hero navy + CTA kanan. */
export function AdminPageHeader({
  title,
  description,
  actionLabel,
  onAction,
  actionIcon,
  actionLoading = false,
}: AdminPageHeaderProps) {
  return (
    <AdminHeroSurface>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-[30px]">
            {title}
          </h1>
          <p className="mt-2 text-[13px] font-medium leading-relaxed text-[#E2E8F0] sm:text-sm">
            {description}
          </p>
        </div>

        {actionLabel && onAction && (
          <Button
            type="button"
            onClick={onAction}
            disabled={actionLoading}
            className="h-10 w-fit shrink-0 self-start rounded-full bg-white px-4 text-xs font-bold text-[#0E2454] shadow-md hover:bg-white/90 lg:self-auto"
          >
            {actionIcon ?? (
              <RefreshCw
                aria-hidden="true"
                className={actionLoading ? "size-4 animate-spin" : "size-4"}
              />
            )}
            {actionLabel}
          </Button>
        )}
      </div>
    </AdminHeroSurface>
  );
}
