import React from "react";
import Avatar from "@/components/ui/Avatar";

export interface UserProfileTriggerProps {
  fullName: string;
  roleLabel: string;
  avatarUrl?: string;
  onClick: () => void;
}

/**
 * Molecule: Direct top-bar profile button (Avatar + Name + Role).
 */
export function UserProfileTrigger({
  fullName,
  roleLabel,
  avatarUrl,
  onClick,
}: UserProfileTriggerProps) {
  return (
    <div className="pl-2 border-l border-[#E2E8F0]">
      <button
        type="button"
        onClick={onClick}
        title="Buka Profil Saya"
        className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
      >
        <Avatar name={fullName} src={avatarUrl} size="sm" />
        <div className="hidden sm:block text-left min-w-0 max-w-[150px]">
          <p
            className="text-xs font-bold text-[#0F172A] leading-tight truncate"
            suppressHydrationWarning
          >
            {fullName}
          </p>
          <p
            className="text-[11px] font-medium text-[#64748B] leading-tight truncate mt-0.5"
            suppressHydrationWarning
          >
            {roleLabel}
          </p>
        </div>
      </button>
    </div>
  );
}

export interface ActivityFeedRowProps {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  desc: string;
  time: string;
  badgeLabel: string;
  badgeCls: string;
}

/**
 * Molecule: Single activity log item row with icon badge and status chip.
 */
export function ActivityFeedRow({
  icon,
  iconBg,
  title,
  desc,
  time,
  badgeLabel,
  badgeCls,
}: ActivityFeedRowProps) {
  return (
    <li className="px-5 py-3.5 flex items-start gap-3.5 hover:bg-[#F8FAFC] transition-colors">
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${iconBg}`}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[13px] font-bold text-[#0F172A] leading-snug line-clamp-1">
            {title}
          </p>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${badgeCls}`}
          >
            {badgeLabel}
          </span>
        </div>
        <p className="text-xs text-[#475569] mt-0.5 line-clamp-1">{desc}</p>
        <span className="block text-[11px] text-[#64748B] mt-1">{time}</span>
      </div>
    </li>
  );
}
