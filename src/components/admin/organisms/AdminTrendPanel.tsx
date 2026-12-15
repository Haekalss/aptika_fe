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
import type { AdminAuditEntry } from "../adminTypes";

export interface AdminTrendPanelProps {
  logs: AdminAuditEntry[];
  loading?: boolean;
}

interface TrendBucket {
  label: string;
  total: number;
}

/** Organism: tren aktivitas admin 8 minggu (diturunkan dari audit log). */
export function AdminTrendPanel({ logs, loading = false }: AdminTrendPanelProps) {
  const data = React.useMemo<TrendBucket[]>(() => {
    const buckets: TrendBucket[] = Array.from({ length: 8 }, (_, index) => ({
      label: `M${index + 1}`,
      total: 0,
    }));
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const timestamps = logs
      .map((log) => new Date(String(log.created_at)).getTime())
      .filter((timestamp) => Boolean(timestamp) && !Number.isNaN(timestamp));
    if (timestamps.length === 0) return buckets;

    // Relatif terhadap aktivitas terbaru (bukan jam sistem) agar render tetap murni.
    const latest = Math.max(...timestamps);
    timestamps.forEach((timestamp) => {
      const weeksAgo = Math.floor((latest - timestamp) / weekMs);
      if (weeksAgo >= 0 && weeksAgo < 8) {
        buckets[8 - 1 - weeksAgo].total += 1;
      }
    });

    return buckets;
  }, [logs]);

  const hasData = data.some((bucket) => bucket.total > 0);
  const total = data.reduce((sum, bucket) => sum + bucket.total, 0);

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
            aria-label={`Grafik tren aktivitas admin 8 minggu terakhir, total ${total} catatan`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 8, right: 6, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="adminTrendFill" x1="0" y1="0" x2="0" y2="1">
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
                  name="Aktivitas admin"
                  stroke="#0E2454"
                  strokeWidth={2.5}
                  fill="url(#adminTrendFill)"
                  dot={{ r: 3, fill: "#0E2454", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#0E2454" }}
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
