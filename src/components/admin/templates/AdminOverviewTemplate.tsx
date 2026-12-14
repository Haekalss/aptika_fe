import * as React from "react";

export interface AdminOverviewTemplateProps {
  hero: React.ReactNode;
  kpis: React.ReactNode;
  activity: React.ReactNode;
  trend: React.ReactNode;
  quickAccess: React.ReactNode;
  extra?: React.ReactNode;
}

/** Template: susunan hero → KPI → tiga panel dashboard admin. */
export function AdminOverviewTemplate({
  hero,
  kpis,
  activity,
  trend,
  quickAccess,
  extra,
}: AdminOverviewTemplateProps) {
  return (
    <div className="space-y-5">
      {hero}
      {kpis}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1.15fr)_minmax(0,0.85fr)] xl:items-start">
        {activity}
        {trend}
        {quickAccess}
      </div>
      {extra}
    </div>
  );
}
