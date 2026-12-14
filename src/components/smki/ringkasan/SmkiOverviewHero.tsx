import * as React from "react";
import { CheckCircle2 } from "lucide-react";

import { SmkiShieldIllustration } from "@/components/atomic";
import { Badge } from "@/components/ui/shadcn/badge";

export interface SmkiOverviewHeroProps {
  title?: string;
  description?: string;
}

const TRUST_ITEMS = ["Aman", "Terpercaya", "Terintegrasi"];

/** Organism: hero lavender ringkasan SMKI sesuai mockup (tanpa fetch). */
export function SmkiOverviewHero({
  title = "Sistem Manajemen Keamanan Informasi (SMKI)",
  description = "Kelola dan monitor keamanan informasi di lingkungan Pemerintah Daerah Provinsi Jawa Barat dengan lebih mudah dan terstruktur.",
}: SmkiOverviewHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#E3D8FF] bg-gradient-to-r from-[#F5F0FF] via-[#F3EEFF] to-[#EBE2FF] px-6 py-7 shadow-[0_6px_24px_rgba(109,40,217,0.06)] sm:px-9 sm:py-9">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-20 size-72 rounded-full bg-white/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 size-72 rounded-full bg-[#C4B5FD]/20 blur-3xl"
      />

      <div className="relative z-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center">
        <div className="min-w-0 max-w-2xl">
          <Badge className="bg-[#6D28D9] text-[11px] font-bold text-white hover:bg-[#5B21B6] dark:bg-[#6D28D9]">
            Sistem Manajemen Keamanan Informasi
          </Badge>
          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-[#0E2454] sm:text-[30px]">
            {title}
          </h1>
          <p className="mt-2 text-[13px] font-medium leading-relaxed text-[#526077] sm:text-sm">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-start gap-4 lg:justify-end">
          <div className="hidden w-40 shrink-0 rounded-2xl border border-white/70 bg-white/85 p-3 shadow-sm sm:block dark:border-[#243A5E] dark:bg-[#0D1D36]/85">
            {TRUST_ITEMS.map((item) => (
              <div key={item} className="flex items-center gap-2.5 py-1.5">
                <CheckCircle2
                  aria-hidden="true"
                  className="size-4 shrink-0 text-[#6D28D9]"
                />
                <span className="text-xs font-semibold text-[#334155] dark:text-slate-200">
                  {item}
                </span>
              </div>
            ))}
          </div>

          <div className="h-40 w-52 shrink-0 sm:h-44 sm:w-56">
            <SmkiShieldIllustration />
          </div>
        </div>
      </div>
    </section>
  );
}
