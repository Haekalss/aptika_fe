"use client";

import * as React from "react";
import Image from "next/image";

import { HeroSearchPill } from "@/components/atomic";
import { cn } from "@/lib/utils";
import type { DashboardCardItem } from "./dashboardFeedService";

export interface DashboardHeroProps {
  name: string;
  cards: DashboardCardItem[];
  query: string;
  onQueryChange: (value: string) => void;
  onNavigate: (path: string) => void;
}

/** Organism: hero sapaan + pencarian modul yang sudah diizinkan untuk user. */
export function DashboardHero({
  name,
  cards,
  query,
  onQueryChange,
  onNavigate,
}: DashboardHeroProps) {
  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return cards
      .filter(
        (card) =>
          card.title.toLowerCase().includes(q) ||
          card.desc.toLowerCase().includes(q) ||
          card.code.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [cards, query]);

  const searching = query.trim().length > 0;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#1B3B82]/40 bg-[#0E2454] px-6 py-7 shadow-[0_8px_28px_rgba(10,30,77,0.18)] sm:px-8 sm:py-8">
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
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08173D]/95 via-[#0E2454]/85 to-[#1B3B82]/45"
      />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-[30px]">
            Halo, {name}! <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-2 text-[13px] font-medium leading-relaxed text-[#E2E8F0] sm:text-sm">
            Selamat datang di APTIKA Tools. Kelola layanan dengan lebih mudah
            dan efisien.
          </p>
        </div>

        <div className="relative w-full max-w-[380px] shrink-0">
          <HeroSearchPill
            value={query}
            onChange={onQueryChange}
            placeholder="Cari di semua modul..."
            ariaLabel="Cari modul layanan"
            className="max-w-none"
          />

          {searching && (
            <div className="absolute left-0 right-0 top-full z-20 mt-2 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl dark:border-[#243A5E] dark:bg-[#0D1D36]">
              <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Modul ditemukan
              </p>
              {results.length > 0 ? (
                <ul className="max-h-64 overflow-y-auto">
                  {results.map((card) => (
                    <li key={card.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(card.path);
                          onQueryChange("");
                        }}
                        className={cn(
                          "w-full rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]",
                          "dark:hover:bg-white/10"
                        )}
                      >
                        <span className="block text-xs font-bold text-[#0F172A] dark:text-white">
                          {card.title}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-[#64748B] dark:text-slate-400">
                          {card.desc}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-2.5 py-3 text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Tidak ada modul yang cocok dengan &quot;{query}&quot;.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
