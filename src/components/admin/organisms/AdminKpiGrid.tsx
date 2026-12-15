import * as React from "react";

import { StatKpiCard } from "@/components/atomic";
import type { AdminKpiCardModel } from "../config/adminKpiViewModel";

export interface AdminKpiGridProps {
  cards: AdminKpiCardModel[];
  loading?: boolean;
  onNavigate: (path: string) => void;
}

/** Organism: empat kartu KPI ringkasan panel admin. */
export function AdminKpiGrid({
  cards,
  loading = false,
  onNavigate,
}: AdminKpiGridProps) {
  return (
    <section
      aria-label="Ringkasan indikator panel admin"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => (
        <StatKpiCard
          key={card.key}
          label={card.label}
          value={card.value}
          caption={card.caption}
          Icon={card.Icon}
          tone={card.tone}
          loading={loading}
          onClick={() => onNavigate(card.path)}
        />
      ))}
    </section>
  );
}
