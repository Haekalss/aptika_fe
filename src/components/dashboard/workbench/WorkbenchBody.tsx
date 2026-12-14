import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import type { DashboardWorkItem } from "../dashboardFeedService";
import { STATUS_TONE_CLS, type DomainMeta } from "./workbenchConfig";

export interface WorkbenchBodyProps {
  loading: boolean;
  error: string | null;
  items: DashboardWorkItem[];
  query: string;
  activeMeta: DomainMeta;
  onRetry: () => void;
  onNavigate: (path: string) => void;
  onResetQuery: () => void;
}

/** Organism: isi meja kerja (kolom, state, dan daftar entri). */
export function WorkbenchBody({
  loading,
  error,
  items,
  query,
  activeMeta,
  onRetry,
  onNavigate,
  onResetQuery,
}: WorkbenchBodyProps) {
  if (loading) {
    return (
      <div className="space-y-3.5 p-5" role="status" aria-live="polite">
        <p className="text-xs font-semibold text-[#526077]">
          Memuat data {activeMeta.label}...
        </p>
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            className="h-12 rounded-xl border border-[#E2E8F0]/60 bg-[#F1F5F9]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-center" role="alert">
        <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#B91C1C]">
          <AlertCircle size={20} aria-hidden="true" />
        </div>
        <p className="text-sm font-bold text-[#0F172A]">
          Gagal memuat data ruang kerja
        </p>
        <p className="mx-auto mt-1 max-w-sm text-xs text-[#526077]">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0E2454] px-4 text-xs font-bold text-white transition-colors hover:bg-[#1B3B82] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
        >
          <RefreshCw size={14} aria-hidden="true" />
          <span>Coba Muat Ulang</span>
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-10 text-center">
        {!query && activeMeta.key === "prioritas" && (
          <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-[#E7F6EE] text-[#007A42]">
            <CheckCircle2 size={20} aria-hidden="true" />
          </div>
        )}
        <p className="text-sm font-bold text-[#0F172A]">
          {query ? `Tidak ada hasil untuk "${query}"` : activeMeta.emptyTitle}
        </p>
        <p className="mx-auto mt-1 max-w-md text-xs text-[#526077]">
          {query
            ? `Coba gunakan kata kunci lain pada tab ${activeMeta.label}.`
            : activeMeta.emptyDesc}
        </p>
        <div className="mt-4 flex justify-center">
          {query ? (
            <button
              type="button"
              onClick={onResetQuery}
              className="min-h-[44px] rounded-xl bg-[#EEF3FA] px-4 text-xs font-bold text-[#0E2454] transition-colors hover:bg-[#DCE7F7] cursor-pointer"
            >
              Reset Pencarian
            </button>
          ) : (
            activeMeta.ctaLabel &&
            activeMeta.ctaPath && (
              <button
                type="button"
                onClick={() => onNavigate(activeMeta.ctaPath as string)}
                className="min-h-[44px] rounded-xl bg-[#0E2454] px-4 text-xs font-bold text-white transition-colors hover:bg-[#1B3B82] cursor-pointer"
              >
                {activeMeta.ctaLabel}
              </button>
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="hidden grid-cols-12 gap-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2.5 text-[11px] font-bold text-[#526077] md:grid">
        <div className="col-span-6">Perihal / Judul</div>
        <div className="col-span-2">Kategori</div>
        <div className="col-span-2">Status</div>
        <div className="col-span-2 text-right">Pembaruan</div>
      </div>

      <ul className="divide-y divide-[#F1F5F9]">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onNavigate(item.href)}
              className="group grid min-h-[60px] w-full grid-cols-1 items-center gap-2 px-4 py-3.5 text-left transition-colors hover:bg-[#F8FAFC] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] sm:px-5 md:grid-cols-12 md:gap-4"
            >
              <div className="min-w-0 md:col-span-6">
                <p className="truncate text-[13px] font-bold text-[#0F172A] group-hover:text-[#0E2454]">
                  {item.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-[#526077]">
                  {item.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-2 md:col-span-2 md:block">
                <span className="inline-block max-w-full truncate rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-bold text-[#334155]">
                  {item.tag}
                </span>
              </div>

              <div className="flex items-center justify-between md:col-span-2 md:block">
                <span
                  className={`inline-block rounded-md px-2.5 py-0.5 text-[11px] font-bold ${
                    STATUS_TONE_CLS[item.statusTone]
                  }`}
                >
                  {item.statusLabel}
                </span>
                <span className="text-[11px] font-medium text-[#526077] md:hidden">
                  {item.timeLabel}
                </span>
              </div>

              <div className="hidden items-center justify-end gap-2 md:col-span-2 md:flex">
                <span className="text-xs font-medium text-[#526077] tabular-nums">
                  {item.timeLabel}
                </span>
                <ChevronRight
                  size={15}
                  aria-hidden="true"
                  className="shrink-0 text-[#94A3B8] transition-all group-hover:translate-x-0.5 group-hover:text-[#0E2454]"
                />
              </div>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
