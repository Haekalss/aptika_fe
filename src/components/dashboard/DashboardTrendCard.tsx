"use client";

import React, { useMemo } from "react";
import { BarChart3 } from "lucide-react";
import { SurfaceCard } from "@/components/atomic";
import type { WeeklyActivityPoint } from "./dashboardFeedService";

interface DashboardTrendCardProps {
  weeklySeries: WeeklyActivityPoint[];
  loading?: boolean;
}

export function DashboardTrendCard({
  weeklySeries,
  loading = false,
}: DashboardTrendCardProps) {
  const buckets = useMemo(
    () =>
      weeklySeries.map((w) => ({
        ...w,
        total: w.suratRfc + w.tugasMagang + w.keamanan,
      })),
    [weeklySeries]
  );

  const maxVal = Math.max(1, ...buckets.map((b) => b.total));
  const total8Weeks = buckets.reduce((acc, b) => acc + b.total, 0);

  return (
    <SurfaceCard
      as="section"
      aria-label="Tren Aktivitas 8 Minggu Terakhir"
      className="border-[#DCE4F0]"
    >
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center shrink-0">
            <BarChart3 size={15} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#0F172A] leading-tight">
              Tren Aktivitas 8 Minggu Terakhir
            </h2>
            <p className="text-[11px] font-medium text-[#526077]">
              Volume catatan mingguan lintas layanan (M1 sampai M8)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0E2454]" aria-hidden="true" />
            Surat & RFC
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#007A42]" aria-hidden="true" />
            Proyek & Magang
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#38BDF8]" aria-hidden="true" />
            Keamanan
          </span>
        </div>
      </div>

      <div className="p-5">
        {loading && total8Weeks === 0 ? (
          <p className="text-xs font-medium text-[#526077]">
            Menghitung volume aktivitas mingguan...
          </p>
        ) : total8Weeks === 0 ? (
          <p className="text-xs font-medium text-[#526077]">
            Belum ada catatan aktivitas yang masuk dalam 8 minggu terakhir.
          </p>
        ) : (
          <div
            className="h-36 flex items-end justify-between gap-2.5 sm:gap-4 pt-3"
            role="img"
            aria-label={`Grafik tren aktivitas 8 minggu terakhir dengan total ${total8Weeks} catatan`}
          >
            {buckets.map((b) => {
              const barPct =
                b.total > 0 ? Math.max(12, Math.round((b.total / maxVal) * 100)) : 4;
              const suratPct = b.total > 0 ? (b.suratRfc / b.total) * 100 : 0;
              const tugasPct = b.total > 0 ? (b.tugasMagang / b.total) * 100 : 0;
              const keamananPct = b.total > 0 ? (b.keamanan / b.total) * 100 : 0;

              return (
                <div
                  key={b.label}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                  title={`${b.label}: ${b.total} entri (Surat/RFC: ${b.suratRfc}, Proyek/Magang: ${b.tugasMagang}, Keamanan: ${b.keamanan})`}
                >
                  <span className="text-[11px] font-bold text-[#0E2454] tabular-nums leading-none">
                    {b.total > 0 ? b.total : ""}
                  </span>
                  <div className="w-full max-w-[54px] flex items-end h-[92px]">
                    {b.total > 0 ? (
                      <div
                        style={{ height: `${barPct}%` }}
                        className="w-full rounded-t-lg overflow-hidden flex flex-col-reverse bg-[#EEF2F7]"
                      >
                        {suratPct > 0 && (
                          <div
                            style={{ height: `${suratPct}%` }}
                            className="w-full bg-[#0E2454]"
                          />
                        )}
                        {tugasPct > 0 && (
                          <div
                            style={{ height: `${tugasPct}%` }}
                            className="w-full bg-[#007A42]"
                          />
                        )}
                        {keamananPct > 0 && (
                          <div
                            style={{ height: `${keamananPct}%` }}
                            className="w-full bg-[#38BDF8]"
                          />
                        )}
                      </div>
                    ) : (
                      <div className="w-full h-1.5 rounded-t bg-[#E2E8F0]" />
                    )}
                  </div>
                  <span className="text-[11px] font-semibold text-[#526077]">
                    {b.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SurfaceCard>
  );
}
