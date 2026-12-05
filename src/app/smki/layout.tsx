"use client";

import { usePathname } from "next/navigation";
import { ModuleWorkspaceShell } from "@/components/layout/ModuleWorkspaceShell";
import { getActiveSmkiItem } from "@/components/smki/modules";
import SmkiHeroBanner from "@/components/smki/layout/SmkiHeroBanner";

export default function SmkiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const activeItem = getActiveSmkiItem(pathname);
  const isMainOverview = pathname === "/smki";
  const isPrintPage = pathname.includes("/print/");

  return (
    <ModuleWorkspaceShell
      title={activeItem.title}
      subtitle={activeItem.desc}
      isPrintPage={isPrintPage}
    >
      <style>{`
        .smki-subpage-content div.rounded-2xl[class*="from-[#064e3b]"]:not(.fixed *),
        .smki-subpage-content div.rounded-2xl[class*="from-[#065f46]"]:not(.fixed *),
        .smki-subpage-content div.rounded-2xl.p-6[class*="bg-[#059669]"]:not(.fixed *),
        .smki-subpage-content header.rounded-2xl[class*="from-emerald-"]:not(.fixed *),
        .smki-subpage-content div.rounded-2xl[class*="from-emerald-"]:not(.fixed *) {
          display: none !important;
        }
        .smki-subpage-content > div[class*="bg-[#f8fafc]"] {
          padding: 0 !important;
          background: transparent !important;
          min-height: auto !important;
        }
        .smki-subpage-content > div.max-w-7xl,
        .smki-subpage-content > div > div.max-w-7xl {
          max-width: none !important;
          padding-left: 0 !important;
          padding-right: 0 !important;
        }
      `}</style>

      <div className="flex flex-col gap-5 font-sans">
        {!isMainOverview && !isPrintPage && (
          <SmkiHeroBanner
            title={activeItem.title}
            desc={activeItem.desc}
            icon={activeItem.icon}
          />
        )}

        <div className={isMainOverview ? "" : "smki-subpage-content"}>
          {children}
        </div>
      </div>
    </ModuleWorkspaceShell>
  );
}
