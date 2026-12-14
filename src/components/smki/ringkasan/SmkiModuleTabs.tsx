"use client";

import * as React from "react";

import { FilterPillButton, HeroSearchPill } from "@/components/atomic";
import { Card } from "@/components/ui/shadcn/card";
import type {
  SmkiOverviewTab,
  SmkiOverviewTabId,
} from "./smkiOverviewGroups";

export interface SmkiModuleTabsProps {
  tabs: SmkiOverviewTab[];
  activeId: SmkiOverviewTabId;
  onActiveChange: (id: SmkiOverviewTabId) => void;
  query: string;
  onQueryChange: (value: string) => void;
}

/** Organism: baris tab 6 kategori + pencarian modul. */
export function SmkiModuleTabs({
  tabs,
  activeId,
  onActiveChange,
  query,
  onQueryChange,
}: SmkiModuleTabsProps) {
  return (
    <Card className="p-2.5">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Kategori modul SMKI"
          className="flex flex-wrap items-center gap-1.5"
        >
          {tabs.map((tab) => (
            <FilterPillButton
              key={tab.id}
              selected={activeId === tab.id}
              onClick={() => onActiveChange(tab.id)}
            >
              {tab.label}
            </FilterPillButton>
          ))}
        </div>

        <HeroSearchPill
          value={query}
          onChange={onQueryChange}
          placeholder="Cari modul SMKI..."
          ariaLabel="Cari modul SMKI"
          className="max-w-[260px] self-end lg:self-auto"
        />
      </div>
    </Card>
  );
}
