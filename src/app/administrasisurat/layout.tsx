"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { FileText } from "lucide-react";
import { ModuleSubpageBanner } from "@/components/atomic";
import { ModuleWorkspaceShell } from "@/components/layout/ModuleWorkspaceShell";
import {
  ADMINISTRASI_SURAT_NAV,
  isChildNavItemActive,
  type ModuleChildMenuItem,
} from "@/components/dashboard/moduleNavConfig";

const SURAT_CHILD_ITEMS = ADMINISTRASI_SURAT_NAV.children.filter(
  (c): c is ModuleChildMenuItem => c.kind !== "group"
);

export default function AdministrasiSuratLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/administrasisurat";
  const isPrintPage = pathname.includes("/print");
  const isMainSuratPage = pathname === "/administrasisurat";

  const activeItem =
    SURAT_CHILD_ITEMS.find((item) => isChildNavItemActive(item, pathname)) ||
    SURAT_CHILD_ITEMS[0];

  const ActiveIcon = activeItem.Icon || FileText;

  return (
    <ModuleWorkspaceShell
      title={activeItem.title}
      subtitle={activeItem.desc}
      isPrintPage={isPrintPage}
    >
      {isMainSuratPage ? (
        children
      ) : (
        <div className="flex flex-col gap-5 pb-8 font-sans">
          <style>{`
            .surat-subpage-content > div.max-w-\\[1200px\\],
            .surat-subpage-content > div.max-w-7xl,
            .surat-subpage-content > div.max-w-4xl {
              max-width: none !important;
            }
            .surat-subpage-content > div[style*="padding: 24px"] {
              padding: 0 !important;
            }
            .surat-subpage-content > div.min-h-screen.bg-\\[\\#F8FAFC\\] {
              min-height: auto !important;
              background: transparent !important;
            }
            .surat-subpage-content > div.min-h-screen.bg-\\[\\#F8FAFC\\] > div.bg-white.border-b {
              display: none !important;
            }
            .surat-subpage-content > div.min-h-screen.bg-\\[\\#F8FAFC\\] > div.px-8.mx-auto.max-w-7xl {
              max-width: none !important;
              padding-left: 0 !important;
              padding-right: 0 !important;
            }
          `}</style>

          {!isPrintPage && (
            <ModuleSubpageBanner
              eyebrow="Administrasi Surat Kedinasan"
              eyebrowColorCls="text-[#BAE6FD]"
              title={activeItem.title}
              desc={activeItem.desc}
              gradientCls="from-[#0E2454] via-[#1B3B82] to-[#1D4ED8]"
              Icon={ActiveIcon}
            />
          )}

          <div className="surat-subpage-content">{children}</div>
        </div>
      )}
    </ModuleWorkspaceShell>
  );
}
