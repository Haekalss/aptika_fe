"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";

import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { SMKI_MODULES } from "@/components/smki/modules";
import {
  SMKI_OVERVIEW_GROUPS,
  SMKI_OVERVIEW_MAPPING_ISSUES,
  SMKI_OVERVIEW_TABS,
  type SmkiOverviewTabId,
} from "@/components/smki/ringkasan/smkiOverviewGroups";
import {
  SMKI_INFO_BANNER,
  SMKI_INFO_PENTING,
} from "@/components/smki/ringkasan/infoPenting";
import { SmkiOverviewHero } from "@/components/smki/ringkasan/SmkiOverviewHero";
import { SmkiModuleTabs } from "@/components/smki/ringkasan/SmkiModuleTabs";
import { SmkiModuleList } from "@/components/smki/ringkasan/SmkiModuleList";
import { SmkiImportantInfoPanel } from "@/components/smki/ringkasan/SmkiImportantInfoPanel";
import { SmkiOverviewTemplate } from "@/components/smki/ringkasan/SmkiOverviewTemplate";

export default function SmkiPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<SmkiOverviewTabId>("aset");

  const q = searchQuery.trim().toLowerCase();
  const searching = q.length > 0;

  if (
    process.env.NODE_ENV !== "production" &&
    SMKI_OVERVIEW_MAPPING_ISSUES.length > 0
  ) {
    console.warn(
      "[SMKI] Mapping ringkasan tidak lengkap:",
      SMKI_OVERVIEW_MAPPING_ISSUES
    );
  }

  const visibleModules = useMemo(() => {
    if (searching) {
      return SMKI_MODULES.filter(
        (module) =>
          module.label.toLowerCase().includes(q) ||
          module.title.toLowerCase().includes(q) ||
          module.desc.toLowerCase().includes(q)
      );
    }
    return (
      SMKI_OVERVIEW_GROUPS.find((group) => group.id === activeTab)?.modules ??
      []
    );
  }, [q, searching, activeTab]);

  const navigate = (path: string) => router.push(path);

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <SmkiOverviewTemplate
        hero={<SmkiOverviewHero />}
        tabs={
          <SmkiModuleTabs
            tabs={SMKI_OVERVIEW_TABS}
            activeId={activeTab}
            onActiveChange={setActiveTab}
            query={searchQuery}
            onQueryChange={setSearchQuery}
          />
        }
        list={
          <SmkiModuleList
            modules={visibleModules}
            query={searchQuery}
            onSelect={navigate}
          />
        }
        aside={
          <SmkiImportantInfoPanel
            items={SMKI_INFO_PENTING}
            banner={SMKI_INFO_BANNER}
            onNavigate={navigate}
          />
        }
      />
    </ServiceRouteGuard>
  );
}
