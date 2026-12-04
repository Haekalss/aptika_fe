"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import { runGuardedNavigation } from "@/utils/guardedNavigation";
import { SMKI_GROUPS, SMKI_MODULES, SMKI_OVERVIEW, modulesByGroup } from "@/components/smki/modules";

const allSmkiItems = [SMKI_OVERVIEW, ...SMKI_MODULES];
const smkiSections: { id: string; label: string | null; items: typeof allSmkiItems }[] = [
  { id: "overview", label: null, items: [SMKI_OVERVIEW] },
  ...SMKI_GROUPS.map((g) => ({
    id: g.id,
    label: g.label as string | null,
    items: modulesByGroup(g.id),
  })),
];

export function getActiveSmkiItem(pathname: string) {
  const isDaftarAsetAlias = pathname.startsWith("/smki/daftar-aset-ti");
  return (
    allSmkiItems.find((item) =>
      item.path === "/smki"
        ? pathname === item.path
        : pathname === item.path ||
          pathname.startsWith(item.path + "/") ||
          (item.path === "/daftar-aset-ti" && isDaftarAsetAlias)
    ) || allSmkiItems[0]
  );
}

export default function SmkiSidebar({ pathname }: { pathname: string }) {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(true);
  const isDaftarAsetAlias = pathname.startsWith("/smki/daftar-aset-ti");

  return (
    <aside className="w-full lg:w-[240px] flex-shrink-0 bg-white/90 dark:bg-[#071733]/90 backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-3 lg:sticky lg:top-2 lg:min-h-[calc(100vh-130px)] print:hidden">
      <button
        type="button"
        suppressHydrationWarning
        onClick={() => setIsDropdownOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all border border-transparent"
      >
        <span className="flex items-center gap-2.5 text-[13.5px] font-extrabold tracking-wide text-[#0b2146] dark:text-white">
          <span className="w-7 h-7 rounded-lg bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 border border-violet-200/60 dark:border-violet-800/60 flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={16} />
          </span>
          <span>SMKI</span>
        </span>
        {isDropdownOpen ? (
          <ChevronUp size={16} className="text-slate-500" />
        ) : (
          <ChevronDown size={16} className="text-slate-500" />
        )}
      </button>

      {isDropdownOpen && (
        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-col gap-1">
          {smkiSections.map((section) => (
            <div key={section.id} className="flex flex-col gap-1">
              {section.label && (
                <div className="flex items-center gap-2 px-3 pt-3 pb-1 border-t border-slate-100 dark:border-slate-800/70 first:border-0 first:pt-1.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-violet-500/80 dark:text-violet-400/80">
                    {section.label}
                  </span>
                  <span className="flex-1 h-px bg-gradient-to-r from-violet-200/70 to-transparent dark:from-violet-800/60" />
                </div>
              )}
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === "/smki"
                    ? pathname === item.path
                    : pathname === item.path ||
                      pathname.startsWith(item.path + "/") ||
                      (item.path === "/daftar-aset-ti" && isDaftarAsetAlias);

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    prefetch={true}
                    onMouseEnter={() => router.prefetch(item.path)}
                    onClick={(e) => {
                      e.preventDefault();
                      runGuardedNavigation(() => router.push(item.path));
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-[12.5px] transition-all ${
                      isActive
                        ? "bg-violet-50/90 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 font-bold border border-violet-200/80 dark:border-violet-900/60 shadow-2xs"
                        : "text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isActive
                          ? "bg-violet-100/90 dark:bg-violet-900/60 text-violet-600 dark:text-violet-300"
                          : "bg-slate-100/80 dark:bg-slate-800 text-violet-600 dark:text-violet-400"
                      }`}
                    >
                      <Icon size={14} />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
