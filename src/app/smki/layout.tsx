"use client";

import { usePathname } from "next/navigation";
import MainLayout from "@/components/layout/MainLayout";
import SmkiSidebar, { getActiveSmkiItem } from "@/components/smki/layout/SmkiSidebar";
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
    <MainLayout
      title={activeItem.title}
      subtitle={activeItem.desc}
      hideSidebar={true}
    >
      {/* Scoped style agar semua sub-fitur SMKI menggunakan Hero Banner Violet yang seragam */}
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

      <div className="flex flex-col lg:flex-row gap-5 items-start font-sans">
        <SmkiSidebar pathname={pathname} />

        <div className="flex-1 min-w-0 w-full flex flex-col gap-5">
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
      </div>
    </MainLayout>
  );
}
