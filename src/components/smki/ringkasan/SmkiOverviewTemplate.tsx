import * as React from "react";

export interface SmkiOverviewTemplateProps {
  hero: React.ReactNode;
  tabs: React.ReactNode;
  list: React.ReactNode;
  aside: React.ReactNode;
}

/** Template: hero → tab + daftar modul, panel informasi di sisi kanan. */
export function SmkiOverviewTemplate({
  hero,
  tabs,
  list,
  aside,
}: SmkiOverviewTemplateProps) {
  return (
    <div className="space-y-5">
      {hero}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
        <div className="min-w-0 space-y-4">
          {tabs}
          {list}
        </div>
        {aside}
      </div>
    </div>
  );
}
