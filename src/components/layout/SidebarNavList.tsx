"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import {
  SidebarMenuItem,
  SidebarSubItem,
  isSubMenuItemActive,
} from "./sidebarMenuData";

interface SingleItemProps {
  item: Extract<SidebarMenuItem, { type: "single" }>;
  isCollapsed: boolean;
  activeSegment: string;
  onSelect: (key: string) => void;
}

export function SidebarSingleMenuItem({
  item,
  isCollapsed,
  activeSegment,
  onSelect,
}: SingleItemProps) {
  const Icon = item.icon;
  const isActive = activeSegment === item.key;

  return (
    <button
      title={isCollapsed ? item.name : undefined}
      className={`
        w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-semibold
        transition-all duration-150 select-none outline-none group
        ${isCollapsed ? "justify-center px-2" : ""}
        ${
          isActive
            ? "bg-blue-50/80 text-[#0b2146] font-extrabold shadow-xs border border-blue-200/70 dark:bg-[#1d4ed8] dark:text-white dark:border-blue-500/50 dark:shadow-blue-500/20"
            : "text-[#0b2146]/90 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-[#0b2146] dark:hover:text-white font-bold"
        }
      `}
      onClick={() => onSelect(item.key)}
    >
      <div
        className={`p-1.5 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105 ${item.iconColor}`}
      >
        <Icon size={16} />
      </div>
      {!isCollapsed && <span className="flex-1 truncate text-[12.5px]">{item.name}</span>}
      {isActive && (
        <span
          className={`w-2 h-2 rounded-full bg-blue-600 dark:bg-sky-400 shadow-[0_0_6px_rgba(37,99,235,0.6)] ${
            isCollapsed ? "absolute right-2" : ""
          }`}
        />
      )}
    </button>
  );
}

interface SubItemRowProps {
  sub: SidebarSubItem;
  pathname: string;
  activeSegment: string;
  onSelect: (key: string) => void;
}

function SidebarSubItemRow({ sub, pathname, activeSegment, onSelect }: SubItemRowProps) {
  if ("kind" in sub && sub.kind === "group") {
    return (
      <div className="flex items-center gap-2 px-2.5 pt-3 pb-1.5 mt-1 border-t border-slate-100 dark:border-slate-800 first:border-0 first:mt-0 first:pt-1.5">
        <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-violet-500/80 dark:text-violet-400/80">
          {sub.label}
        </span>
        <span className="flex-1 h-px bg-gradient-to-r from-violet-200/80 to-transparent dark:from-violet-800/60" />
      </div>
    );
  }

  const SubIcon = sub.icon;
  const isSubActive = isSubMenuItemActive(sub.key, pathname, activeSegment);

  return (
    <button
      className={`
        w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs font-semibold
        transition-all duration-150 select-none outline-none group
        ${
          isSubActive
            ? "bg-violet-50/90 text-violet-800 font-extrabold shadow-xs border border-violet-200/70 dark:bg-violet-800 dark:text-white dark:border-violet-500/50"
            : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-[#0b2146] dark:hover:text-white"
        }
      `}
      onClick={() => onSelect(sub.key)}
    >
      <div
        className={`p-1 rounded-md flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105 ${sub.iconColor}`}
      >
        <SubIcon size={14} />
      </div>
      <span className="flex-1 truncate text-[12px]">{sub.name}</span>
      {isSubActive && (
        <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400 shadow-[0_0_5px_rgba(124,58,237,0.6)]" />
      )}
    </button>
  );
}

interface GroupItemProps {
  item: Extract<SidebarMenuItem, { type: "group" }>;
  isCollapsed: boolean;
  isOpen: boolean;
  isActive: boolean;
  pathname: string;
  activeSegment: string;
  onToggleGroup: () => void;
  onSelect: (key: string) => void;
}

export function SidebarGroupMenuItem({
  item,
  isCollapsed,
  isOpen,
  isActive,
  pathname,
  activeSegment,
  onToggleGroup,
  onSelect,
}: GroupItemProps) {
  const Icon = item.icon;
  const isSmki = item.name === "SMKI";

  const activeGroupClass = isSmki
    ? "bg-violet-50/80 text-violet-950 font-extrabold shadow-xs border border-violet-200/70 dark:bg-violet-800/80 dark:text-white dark:border-violet-500/50"
    : "bg-purple-50/80 text-[#0b2146] font-extrabold shadow-xs border border-purple-200/70 dark:bg-[#1d4ed8]/80 dark:text-white dark:border-blue-500/50";

  return (
    <div className="space-y-1">
      <button
        title={isCollapsed ? item.name : undefined}
        className={`
          w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-semibold
          transition-all duration-150 select-none outline-none group
          ${isCollapsed ? "justify-center px-2" : ""}
          ${
            isActive
              ? activeGroupClass
              : "text-[#0b2146]/90 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-[#0b2146] dark:hover:text-white font-bold"
          }
        `}
        onClick={onToggleGroup}
      >
        <div
          className={`p-1.5 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105 ${item.iconColor}`}
        >
          <Icon size={16} />
        </div>
        {!isCollapsed && (
          <>
            <span className="flex-1 truncate text-[12.5px] font-bold">{item.name}</span>
            <div className="text-slate-400 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-white transition-colors ml-1">
              {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            </div>
          </>
        )}
        {isCollapsed && isActive && (
          <span
            className={`w-2 h-2 rounded-full ${
              isSmki ? "bg-violet-600" : "bg-purple-600"
            } dark:bg-sky-400 shadow-[0_0_6px_rgba(147,51,234,0.6)] absolute right-2`}
          />
        )}
      </button>

      {!isCollapsed && isOpen && (
        <div className="ml-3 pl-3 border-l-2 border-slate-100 dark:border-slate-800 space-y-1 pt-1 animate-in fade-in duration-200">
          {item.subItems.map((sub) => (
            <SidebarSubItemRow
              key={"kind" in sub && sub.kind === "group" ? `group-${sub.label}` : sub.key}
              sub={sub}
              pathname={pathname}
              activeSegment={activeSegment}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}
