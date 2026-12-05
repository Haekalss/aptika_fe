"use client";

import React from "react";
import { Menu, RefreshCw } from "lucide-react";
import { SearchInputBox, UserProfileTrigger } from "@/components/atomic";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";

export interface DashboardTopBarProps {
  title?: string;
  subtitle?: string;
  fullName: string;
  roleLabel: string;
  unitName: string;
  avatarUrl?: string;
  isAdmin: boolean;
  isSuperAdmin?: boolean;
  showSearch?: boolean;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  selectedBidangId?: string;
  bidangOptions?: SelectOption[];
  matrixLoading?: boolean;
  onBidangChange?: (val: string) => void;
  showRefresh?: boolean;
  feedLoading?: boolean;
  onRefresh?: () => void;
  onOpenMobileRail: () => void;
  onOpenProfile: () => void;
}

export function DashboardTopBar({
  title = "Dashboard",
  subtitle,
  fullName,
  roleLabel,
  unitName,
  avatarUrl,
  isSuperAdmin = false,
  showSearch = true,
  searchQuery = "",
  onSearchChange,
  selectedBidangId = "all",
  bidangOptions = [],
  matrixLoading = false,
  onBidangChange,
  showRefresh = true,
  feedLoading = false,
  onRefresh,
  onOpenMobileRail,
  onOpenProfile,
}: DashboardTopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-7 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileRail}
            aria-label="Buka menu navigasi"
            className="lg:hidden w-10 h-10 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1B3B82] flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
          >
            <Menu size={18} aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight leading-tight truncate">
              {title}
            </h1>
            <p
              className="hidden sm:block text-[11px] font-medium text-[#64748B] truncate"
              suppressHydrationWarning
            >
              {subtitle || unitName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {showSearch && onSearchChange && (
            <SearchInputBox
              value={searchQuery}
              onChange={onSearchChange}
              variant="topbar"
            />
          )}

          {isSuperAdmin && onBidangChange && bidangOptions.length > 0 && (
            <div className="hidden xl:block w-[205px] text-[#0F172A]">
              <CustomSelect
                id="header-bidang-select"
                value={selectedBidangId}
                disabled={matrixLoading}
                options={bidangOptions}
                onChange={onBidangChange}
              />
            </div>
          )}

          {showRefresh && onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              aria-label="Muat ulang data dashboard"
              title="Muat ulang data"
              className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1B3B82]/40 hover:text-[#1B3B82] text-[#475569] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={feedLoading ? "animate-spin text-[#1B3B82]" : ""}
              />
            </button>
          )}

          <UserProfileTrigger
            fullName={fullName}
            roleLabel={roleLabel}
            avatarUrl={avatarUrl}
            onClick={onOpenProfile}
          />
        </div>
      </div>
    </header>
  );
}
