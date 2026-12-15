"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/shadcn/input";

export interface HeroSearchPillProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

/** Atom: search pill putih melingkar untuk hero (metadata, tanpa fetch). */
export function HeroSearchPill({
  value,
  onChange,
  placeholder = "Cari di semua modul...",
  ariaLabel = "Cari modul",
  className,
}: HeroSearchPillProps) {
  const inputId = React.useId();

  return (
    <div
      role="search"
      className={cn("relative w-full max-w-[380px]", className)}
    >
      <label htmlFor={inputId} className="sr-only">
        {ariaLabel}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#64748B]"
      />
      <Input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 rounded-full border-[#E2E8F0] bg-white pl-10 pr-9 text-[13px] shadow-md shadow-[#0E2454]/5 placeholder:text-[#94A3B8] focus-visible:ring-[#1B3B82]/30 dark:border-[#243A5E] dark:bg-[#0D1D36]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Hapus pencarian"
          className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] dark:text-slate-400 dark:hover:bg-white/10"
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </div>
  );
}
