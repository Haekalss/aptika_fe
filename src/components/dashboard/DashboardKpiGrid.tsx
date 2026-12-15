import * as React from "react";

import { StatKpiCard } from "@/components/atomic";
import type { DashboardKpiCardViewModel } from "./dashboardKpiViewModel";

export interface DashboardKpiGridProps {
  cards: DashboardKpiCardViewModel[];
  loading?: boolean;
  onNavigate: (path: string) => void;
}

/** Organism: grid 4 kartu KPI (1/2/4 kolom sesuai breakpoint). */
export function DashboardKpiGrid({
  cards,
  loading = false,
  onNavigate,
}: DashboardKpiGridProps) {
  return (
    <section
      aria-label="Ringkasan indikator utama"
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
          sparkline={card.sparkline}
          delta={card.delta}
          deltaCaption="vs minggu lalu"
          loading={loading}
          onClick={() => onNavigate(card.path)}
        />
      ))}
    </section>
  );
}
