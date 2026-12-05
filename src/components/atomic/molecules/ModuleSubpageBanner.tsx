import React from "react";
import type { LucideIcon } from "lucide-react";

export interface ModuleSubpageBannerProps {
  eyebrow: string;
  eyebrowColorCls?: string;
  title: string;
  desc: string;
  gradientCls?: string;
  Icon: LucideIcon;
}

/**
 * Molecule: Uniform Jawa Barat gradient header banner shared across module subpages.
 */
export function ModuleSubpageBanner({
  eyebrow,
  eyebrowColorCls = "text-[#BAE6FD]",
  title,
  desc,
  gradientCls = "from-[#0E2454] via-[#1B3B82] to-[#1D4ED8]",
  Icon,
}: ModuleSubpageBannerProps) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-r ${gradientCls} rounded-2xl text-white shadow-md px-6 py-5 flex items-center gap-4 print:hidden`}
    >
      <div className="w-12 h-12 rounded-xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center text-white shrink-0">
        <Icon size={24} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className={`text-[11px] font-semibold ${eyebrowColorCls} uppercase tracking-wider`}>
          {eyebrow}
        </p>
        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight mt-0.5">
          {title}
        </h2>
        <p className="text-xs text-[#E2E8F0] mt-0.5 line-clamp-2">{desc}</p>
      </div>
    </div>
  );
}
