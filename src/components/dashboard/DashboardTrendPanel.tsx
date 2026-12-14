"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";

import { IconBadge } from "@/components/atomic";
import { Badge } from "@/components/ui/shadcn/badge";
import { Card } from "@/components/ui/shadcn/card";
import { Skeleton } from "@/components/ui/shadcn/skeleton";
import type { WeeklyActivityPoint } from "./dashboardFeedService";

export interface DashboardTrendPanelProps {
  series: WeeklyActivityPoint[];
  loading?: boolean;
}

/** Organism: area chart tren 8 minggu dari agregat feed yang sudah ada. */
export function DashboardTrendPanel({
  series,
  loading = false,
}: DashboardTrendPanelProps) {
  const data = React.useMemo(
    () =>
      series.map((point) => ({
        label: point.label,
        total: point.suratRfc + point.tugasMagang + point.keamanan,
        suratRfc: point.suratRfc,
        tugasMagang: point.tugasMagang,
        keamanan: point.keamanan,
      })),
    [series]
  );

  const hasData = data.some((point) => point.total > 0);

  return (
    <Card className="h-full">
      <div className="flex items-center justify-between gap-3 border-b border-[#F1F5F9] px-5 py-4 dark:border-[#243A5E]">
        <div className="flex min-w-0 items-center gap-2.5">
          <IconBadge Icon={BarChart3} tone="blue" size="sm" shape="rounded" />
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
              Tren Aktivitas
            </h2>
            <p className="text-[11px] font-medium text-[#64748B]">
              Volume catatan mingguan lintas layanan
            </p>
          </div>
        </div>
        <Badge
          variant="secondary"
          className="shrink-0 bg-[#EEF3FA] text-[10px] font-bold text-[#1B3B82] dark:bg-[#1B3B82]/30 dark:text-[#93C5FD]"
        >
          8 Minggu
        </Badge>
      </div>

      <div className="px-3 pb-4 pt-4 sm:px-4">
        {loading && !hasData ? (
          <div className="flex h-[220px] items-end gap-3 px-2" role="status" aria-live="polite">
            {[55, 70, 48, 82, 64, 90, 76, 60].map((height, index) => (
              <Skeleton
                key={index}
                className="flex-1 rounded-t-md"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        ) : !hasData ? (
          <div className="flex h-[220px] items-center justify-center px-4 text-center">
            <p className="text-xs font-medium text-[#64748B]">
              Belum ada catatan aktivitas dalam 8 minggu terakhir.
            </p>
          </div>
        ) : (
          <div
            className="h-[220px] w-full"
            role="img"
            aria-label={`Grafik tren aktivitas 8 minggu terakhir, total ${data.reduce(
              (sum, point) => sum + point.total,
              0
            )} catatan`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 8, right: 6, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="dashboardTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width={40}
                  allowDecimals={false}
                  domain={[0, "auto"]}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E2E8F0",
                    fontSize: 12,
                  }}
                  labelStyle={{ fontWeight: 700, color: "#0E2454" }}
                  cursor={{ stroke: "#94A3B8", strokeDasharray: "4 4" }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total aktivitas"
                  stroke="#1B3B82"
                  strokeWidth={2.5}
                  fill="url(#dashboardTrendFill)"
                  dot={{ r: 3, fill: "#1B3B82", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#1B3B82" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <p className="border-t border-[#F1F5F9] px-5 py-3 text-[11px] font-medium text-[#94A3B8] dark:border-[#243A5E]">
        Permintaan &amp; aktivitas mingguan
      </p>
    </Card>
  );
}
