import React from "react";
import Avatar from "@/components/ui/Avatar";

export interface UserProfileTriggerProps {
  fullName: string;
  roleLabel: string;
  avatarUrl?: string;
  tone?: "dark" | "light";
  onClick: () => void;
}

/**
 * Molecule: Direct top-bar profile button (Avatar + Name + Role).
 */
export function UserProfileTrigger({
  fullName,
  roleLabel,
  avatarUrl,
  tone = "dark",
  onClick,
}: UserProfileTriggerProps) {
  const isDark = tone === "dark";

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${fullName} (${roleLabel}) - Buka Profil`}
      className={`flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
        isDark
          ? "bg-white/10 hover:bg-white/[0.16] border-white/15 focus-visible:ring-[#FACC15]"
          : "bg-white hover:bg-[#F4F7FB] border-[#DCE4F0] focus-visible:ring-[#1B3B82]"
      }`}
    >
      <Avatar
        name={fullName}
        src={avatarUrl}
        size="sm"
        className={isDark ? "ring-1 ring-[#FACC15]/50" : "ring-1 ring-[#DCE4F0]"}
      />
      <span
        className={`hidden sm:block text-xs font-bold leading-none truncate max-w-[140px] ${
          isDark ? "text-white" : "text-[#0E2454]"
        }`}
        suppressHydrationWarning
      >
        {fullName}
      </span>
    </button>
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
  onClick?: () => void;
}

/**
 * Molecule: Single activity log item row with optional interactive navigation.
 */
export function ActivityFeedRow({
  icon,
  iconBg,
  title,
  desc,
  time,
  badgeLabel,
  badgeCls,
  onClick,
}: ActivityFeedRowProps) {
  const innerContent = (
    <>
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${iconBg}`}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[13px] font-bold text-[#0F172A] group-hover:text-[#0E2454] leading-snug line-clamp-1">
            {title}
          </p>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${badgeCls}`}
          >
            {badgeLabel}
          </span>
        </div>
        <p className="text-xs text-[#475569] mt-0.5 line-clamp-1">{desc}</p>
        <span className="block text-[11px] font-medium text-[#526077] mt-1">
          {time}
        </span>
      </div>
    </>
  );

  if (onClick) {
    return (
      <li>
        <button
          type="button"
          onClick={onClick}
          className="group w-full text-left px-5 py-3.5 min-h-[64px] flex items-start gap-3.5 hover:bg-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82]"
        >
          {innerContent}
        </button>
      </li>
    );
  }

  return (
    <li className="px-5 py-3.5 flex items-start gap-3.5 hover:bg-[#F8FAFC] transition-colors">
      {innerContent}
    </li>
  );
}
