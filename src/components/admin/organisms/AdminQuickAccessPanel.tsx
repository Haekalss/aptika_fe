import * as React from "react";

import { QuickAccessTile, SectionHeading } from "@/components/atomic";
import { Card } from "@/components/ui/shadcn/card";
import type { AdminQuickAccessItem } from "../config/adminHeroConfig";

export interface AdminQuickAccessPanelProps {
  items: AdminQuickAccessItem[];
  onNavigate: (path: string) => void;
}

/** Organism: akses cepat ke modul panel admin sesuai role user. */
export function AdminQuickAccessPanel({
  items,
  onNavigate,
}: AdminQuickAccessPanelProps) {
  return (
    <Card className="h-full">
      <div className="border-b border-[#F1F5F9] px-5 py-4 dark:border-[#243A5E]">
        <SectionHeading
          title="Quick Access"
          description="Akses modul yang sering digunakan"
        />
      </div>

      <div className="p-5">
        {items.length === 0 ? (
          <p className="py-6 text-center text-xs font-medium text-[#64748B]">
            Tidak ada modul yang dapat diakses.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            {items.map((item) => (
              <QuickAccessTile
                key={item.id}
                Icon={item.Icon}
                label={item.label}
                tone={item.tone}
                title={item.desc}
                onClick={() => onNavigate(item.path)}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
