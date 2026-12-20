import * as React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Use subtle pulse on dark navy surfaces instead of light slate shimmer */
  tone?: "light" | "navy";
}

export function Skeleton({
  className,
  tone = "light",
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-xl",
        tone === "navy" ? "bg-white/12 animate-pulse" : "skeleton-shimmer",
        className
      )}
      {...props}
    />
  );
}

/** Drop-in skeleton rows for any HTML <tbody> table while data is fetching. */
export function TableRowsSkeleton({
  columns,
  rows = 6,
  compact = false,
}: {
  columns: number;
  rows?: number;
  compact?: boolean;
}) {
  const widths = ["w-3/4", "w-5/6", "w-2/3", "w-4/5", "w-1/2", "w-3/5"];
  const py = compact ? "py-2.5" : "py-3.5";

  return (
    <>
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <tr key={rowIdx} aria-hidden="true">
          {Array.from({ length: columns }).map((__, colIdx) => {
            const isFirst = colIdx === 0;
            const isLast = colIdx === columns - 1;
            const widthClass = isFirst
              ? "w-7 mx-auto"
              : isLast
              ? "w-16 ml-auto"
              : widths[(rowIdx + colIdx) % widths.length];

            return (
              <td key={colIdx} className={`px-3 ${py}`}>
                <Skeleton className={`h-3.5 rounded-md ${widthClass}`} />
                {colIdx === 1 && !compact && (
                  <Skeleton className="h-2.5 w-2/5 rounded-md mt-1.5" />
                )}
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

/** Responsive grid of skeleton cards. */
export function CardGridSkeleton({
  count = 4,
  columns = 2,
  cardHeight = "h-36",
}: {
  count?: number;
  columns?: 2 | 3 | 4;
  cardHeight?: string;
}) {
  const colClass =
    columns === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : columns === 3
      ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 md:grid-cols-2";

  return (
    <div
      role="status"
      aria-label="Memuat konten"
      className={`grid ${colClass} gap-4`}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`rounded-2xl bg-white dark:bg-[#0d1d36] border border-[#DCE4F0] dark:border-slate-800 p-5 flex flex-col justify-between ${cardHeight}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-3.5 w-2/5 rounded-md" />
              <Skeleton className="h-6 w-1/3 rounded-lg" />
            </div>
            <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
          </div>
          <Skeleton className="h-3 w-3/4 rounded-md" />
        </div>
      ))}
    </div>
  );
}

/** Route-level skeleton for standard module & admin pages (header + KPIs + filter + table). */
export function WorkspacePageSkeleton({
  withTopBar = false,
  kpiCount = 3,
  tableColumns = 6,
  tableRows = 6,
}: {
  withTopBar?: boolean;
  kpiCount?: 0 | 2 | 3 | 4;
  tableColumns?: number;
  tableRows?: number;
}) {
  const content = (
    <div
      role="status"
      aria-label="Memuat halaman"
      className="space-y-5 w-full"
    >
      {/* Banner / Page Header Skeleton */}
      <div className="rounded-2xl bg-white dark:bg-[#0d1d36] border border-[#DCE4F0] dark:border-slate-800 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <Skeleton className="w-12 h-12 rounded-2xl shrink-0" />
          <div className="space-y-2 flex-1 max-w-md">
            <Skeleton className="h-5 w-48 rounded-lg" />
            <Skeleton className="h-3.5 w-72 max-w-full rounded-md" />
          </div>
        </div>
        <Skeleton className="h-10 w-36 rounded-xl shrink-0" />
      </div>

      {/* KPI Row */}
      {kpiCount > 0 && (
        <CardGridSkeleton
          count={kpiCount}
          columns={kpiCount === 2 ? 2 : kpiCount === 4 ? 4 : 3}
          cardHeight="h-28"
        />
      )}

      {/* Table Surface Skeleton */}
      <div className="rounded-2xl bg-white dark:bg-[#0d1d36] border border-[#DCE4F0] dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-9 w-60 rounded-xl" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-32 rounded-xl" />
            <Skeleton className="h-9 w-28 rounded-xl" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f1f5fb] dark:bg-slate-900/60 border-b border-[#E2E8F0] dark:border-slate-800">
                {Array.from({ length: tableColumns }).map((_, i) => (
                  <th key={i} className="px-3 py-3">
                    <Skeleton className="h-3 w-16 rounded" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <TableRowsSkeleton columns={tableColumns} rows={tableRows} />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  if (!withTopBar) return content;

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-[#0E2454]">
      <div className="h-14 px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-4">
        <Skeleton tone="navy" className="h-4 w-48 rounded-md" />
        <div className="flex items-center gap-2.5">
          <Skeleton tone="navy" className="w-8 h-8 rounded-xl" />
          <Skeleton tone="navy" className="h-8 w-32 rounded-full" />
        </div>
      </div>
      <div className="flex-1 min-w-0 bg-[#EEF2F7] dark:bg-[#070f1e] lg:rounded-tl-[24px] px-4 sm:px-6 lg:px-7 py-6">
        <div className="max-w-[1360px] mx-auto">{content}</div>
      </div>
    </div>
  );
}

/** Route-level skeleton specifically matching /dashboard layout. */
export function DashboardPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat dashboard"
      className="flex-1 min-w-0 flex flex-col bg-[#0E2454]"
    >
      <div className="h-14 px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-4">
        <Skeleton tone="navy" className="h-4 w-56 rounded-md" />
        <div className="flex items-center gap-2">
          <Skeleton tone="navy" className="w-9 h-9 rounded-xl" />
          <Skeleton tone="navy" className="w-9 h-9 rounded-xl" />
          <Skeleton tone="navy" className="h-9 w-36 rounded-full" />
        </div>
      </div>
      <div className="flex-1 min-w-0 bg-[#EEF2F7] dark:bg-[#070f1e] lg:rounded-tl-[24px] px-4 sm:px-6 lg:px-7 py-6">
        <div className="max-w-[1360px] mx-auto space-y-5">
          {/* Hero */}
          <div className="rounded-2xl bg-white dark:bg-[#0d1d36] border border-[#DCE4F0] dark:border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2.5 flex-1">
              <Skeleton className="h-3.5 w-32 rounded-full" />
              <Skeleton className="h-7 w-64 rounded-lg" />
              <Skeleton className="h-4 w-80 max-w-full rounded-md" />
            </div>
            <Skeleton className="h-11 w-full md:w-72 rounded-xl" />
          </div>

          {/* 4 KPI Cards */}
          <CardGridSkeleton count={4} columns={4} cardHeight="h-28" />

          {/* Activity + Trend 2-column grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0d1d36] border border-[#DCE4F0] dark:border-slate-800 p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-40 rounded-md" />
                <Skeleton className="h-7 w-24 rounded-lg" />
              </div>
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 py-2 border-t border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Skeleton className="w-9 h-9 rounded-xl shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-3.5 w-3/5 rounded-md" />
                      <Skeleton className="h-3 w-2/5 rounded-md" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full shrink-0" />
                </div>
              ))}
            </div>
            <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0d1d36] border border-[#DCE4F0] dark:border-slate-800 p-5 space-y-4">
              <Skeleton className="h-5 w-36 rounded-md" />
              <Skeleton className="h-48 w-full rounded-xl" />
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Route-level skeleton for form / profile / detail pages. */
export function FormPageSkeleton({
  withTopBar = false,
}: {
  withTopBar?: boolean;
}) {
  const body = (
    <div
      role="status"
      aria-label="Memuat formulir"
      className="max-w-4xl mx-auto space-y-5"
    >
      <div className="rounded-2xl bg-white dark:bg-[#0d1d36] border border-[#DCE4F0] dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <Skeleton className="w-14 h-14 rounded-2xl shrink-0" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-5 w-48 rounded-lg" />
            <Skeleton className="h-3.5 w-64 max-w-full rounded-md" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-28 rounded" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Skeleton className="h-10 w-24 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </div>
    </div>
  );

  if (!withTopBar) return body;

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-[#0E2454]">
      <div className="h-14 px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-4">
        <Skeleton tone="navy" className="h-4 w-44 rounded-md" />
        <Skeleton tone="navy" className="h-8 w-32 rounded-full" />
      </div>
      <div className="flex-1 min-w-0 bg-[#EEF2F7] dark:bg-[#070f1e] lg:rounded-tl-[24px] px-4 sm:px-6 lg:px-7 py-6">
        {body}
      </div>
    </div>
  );
}

/** Tailored skeleton for /portal-magang (desktop sidebar + mobile bottom bar). */
export function PortalMagangSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat Portal Peserta Magang"
      className="min-h-dvh w-full flex flex-col bg-[#0E2454]"
    >
      <div className="h-[3px] w-full bg-gradient-to-r from-[#1B3B82] via-[#009B4D] to-[#FACC15]" />
      <div className="flex-1 min-h-0 w-full flex">
        <aside className="hidden lg:flex w-[256px] p-4 flex-col justify-between shrink-0">
          <div className="space-y-6">
            <Skeleton tone="navy" className="h-10 w-40 rounded-xl" />
            <div className="space-y-2">
              <Skeleton tone="navy" className="h-3 w-24 rounded" />
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} tone="navy" className="h-11 w-full rounded-xl" />
              ))}
            </div>
          </div>
          <Skeleton tone="navy" className="h-11 w-full rounded-xl" />
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          <div className="h-12 sm:h-14 px-4 sm:px-6 flex items-center justify-between">
            <Skeleton tone="navy" className="h-4 w-44 rounded-md" />
            <Skeleton tone="navy" className="lg:hidden h-8 w-16 rounded-lg" />
          </div>
          <div className="flex-1 bg-[#EEF2F7] rounded-t-[18px] lg:rounded-t-none lg:rounded-tl-[24px] p-3.5 sm:p-6">
            <div className="max-w-[1360px] mx-auto space-y-4">
              <div className="rounded-2xl bg-white border border-[#DCE4F0] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-36 rounded-full" />
                    <Skeleton className="h-6 w-56 rounded-lg" />
                    <Skeleton className="h-3.5 w-72 max-w-full rounded-md" />
                  </div>
                  <div className="hidden lg:flex gap-2">
                    <Skeleton className="h-10 w-32 rounded-xl" />
                    <Skeleton className="h-10 w-32 rounded-xl" />
                  </div>
                </div>
                <Skeleton className="h-2.5 w-full rounded-full" />
              </div>

              <CardGridSkeleton count={4} columns={2} cardHeight="h-28" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
