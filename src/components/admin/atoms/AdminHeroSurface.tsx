import * as React from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

export interface AdminHeroSurfaceProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Atom: permukaan hero navy panel admin dengan foto gedung Diskominfo.
 * Dipakai bersama oleh AdminHero (dashboard) dan AdminPageHeader.
 */
export function AdminHeroSurface({
  children,
  className,
}: AdminHeroSurfaceProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-3xl border border-[#1B3B82]/40 bg-[#0E2454] px-6 py-7 shadow-[0_8px_28px_rgba(10,30,77,0.18)] sm:px-9 sm:py-8",
        className
      )}
    >
      <Image
        src="/bg-diskominfo.png"
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 70vw"
        className="pointer-events-none select-none object-cover object-[70%_50%] brightness-[0.6]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A1E4D]/95 via-[#0E2454]/95 to-[#1B3B82]/40"
      />
      <div className="relative z-10">{children}</div>
    </section>
  );
}
