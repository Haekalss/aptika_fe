"use client";

import * as React from "react";

import { ModuleListRow } from "@/components/atomic";
import type { SmkiModule } from "@/components/smki/modules";
import { Card } from "@/components/ui/shadcn/card";

export interface SmkiModuleListProps {
  modules: SmkiModule[];
  onSelect: (path: string) => void;
  query?: string;
}

/** Organism: daftar modul SMKI dua kolom bergaya mockup. */
export function SmkiModuleList({
  modules,
  onSelect,
  query,
}: SmkiModuleListProps) {
  if (modules.length === 0) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm font-bold text-[#0F172A] dark:text-white">
          {query
            ? `Tidak ada modul yang cocok dengan "${query}"`
            : "Belum ada modul pada kategori ini"}
        </p>
        <p className="mx-auto mt-1 max-w-sm text-xs text-[#64748B]">
          Coba kata kunci lain atau pilih kategori yang berbeda.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-1.5 sm:p-2.5">
      <ul className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
        {modules.map((module) => (
          <li
            key={module.path}
            title={module.title}
            className="border-b border-[#EEF2F7] last:border-b-0 dark:border-[#243A5E]"
          >
            <ModuleListRow
              Icon={module.icon}
              title={module.label}
              description={module.desc}
              onClick={() => onSelect(module.path)}
              tone="violet"
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
