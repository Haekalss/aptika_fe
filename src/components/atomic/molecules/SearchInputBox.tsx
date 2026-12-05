"use client";

import React from "react";
import { Search, X } from "lucide-react";

export interface SearchInputBoxProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  variant?: "topbar" | "mobile";
  className?: string;
}

/**
 * Molecule: Reusable search input with clear action for topbar and mobile viewports.
 */
export function SearchInputBox({
  value,
  onChange,
  placeholder = "Cari aktivitas...",
  ariaLabel = "Cari aktivitas terbaru",
  variant = "topbar",
  className = "",
}: SearchInputBoxProps) {
  if (variant === "mobile") {
    return (
      <div className={`relative flex-1 ${className}`}>
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel}
          className="w-full h-11 pl-4 pr-10 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Hapus pencarian"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#475569] flex items-center justify-center cursor-pointer"
          >
            <X size={14} aria-hidden="true" />
          </button>
        ) : (
          <Search
            size={14}
            aria-hidden="true"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none"
          />
        )}
      </div>
    );
  }

  return (
    <div className={`relative hidden md:block w-[220px] xl:w-[250px] ${className}`}>
      <Search
        size={14}
        aria-hidden="true"
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A] placeholder:text-[#64748B] hover:border-[#CBD5E1] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Hapus pencarian"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg hover:bg-slate-200/70 text-[#475569] flex items-center justify-center cursor-pointer"
        >
          <X size={13} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
