"use client";

import * as React from "react";

import { HeroSearchPill } from "@/components/atomic";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/shadcn/popover";
import { AdminHeroSurface } from "../atoms/AdminHeroSurface";
import type { AdminQuickAccessItem } from "../config/adminHeroConfig";

export interface AdminHeroProps {
  name: string;
  description?: string;
  items: AdminQuickAccessItem[];
  query: string;
  onQueryChange: (value: string) => void;
  onNavigate: (path: string) => void;
}

/** Organism: hero navy + gedung, sapaan admin, dan pencarian modul role-aware. */
export function AdminHero({
  name,
  description = "Selamat datang di Panel Admin APTIKA Tools. Pantau aktivitas dan akses layanan dalam satu tempat.",
  items,
  query,
  onQueryChange,
  onNavigate,
}: AdminHeroProps) {
  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return items
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [items, query]);

  const searching = query.trim().length > 0;

  return (
    <AdminHeroSurface>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-[30px]">
            Halo, {name}! <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-2 text-[13px] font-medium leading-relaxed text-[#E2E8F0] sm:text-sm">
            {description}
          </p>
        </div>

        <Popover
          open={searching}
          onOpenChange={(open) => {
            if (!open) onQueryChange("");
          }}
        >
          <PopoverAnchor asChild>
            <div className="relative w-full max-w-[380px] shrink-0">
              <HeroSearchPill
                value={query}
                onChange={onQueryChange}
                placeholder="Cari di semua modul..."
                ariaLabel="Cari modul panel admin"
                className="max-w-none"
              />
            </div>
          </PopoverAnchor>
          <PopoverContent
            side="bottom"
            align="end"
            collisionPadding={12}
            className="w-[280px] p-2"
          >
            <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
              Modul ditemukan
            </p>
            {results.length > 0 ? (
              <ul className="max-h-64 overflow-y-auto">
                {results.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(item.path);
                        onQueryChange("");
                      }}
                      className="w-full rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] dark:hover:bg-white/10"
                    >
                      <span className="block text-xs font-bold text-[#0F172A] dark:text-white">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[#64748B] dark:text-slate-400">
                        {item.desc}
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
          </PopoverContent>
        </Popover>
      </div>
    </AdminHeroSurface>
  );
}
