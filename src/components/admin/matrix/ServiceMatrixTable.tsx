"use client";

import * as React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

import type { AdminBidangMatrix } from "../adminTypes";
import { ServiceStatusPill } from "./ServiceStatusPill";

export interface MatrixColumn {
  code: string;
  label: string;
}

export interface ServiceMatrixTableProps {
  matrix: AdminBidangMatrix[];
  columns: MatrixColumn[];
  loading?: boolean;
  error?: string | null;
  updatingKey?: string | null;
  onToggle: (
    bidangId: number,
    serviceId: number,
    currentStatus: boolean,
    bidangCode: string,
    serviceName: string
  ) => void;
  onRetry: () => void;
}

/** Organism: tabel matriks bidang × layanan dengan status Aktif/Nonaktif. */
export function ServiceMatrixTable({
  matrix,
  columns,
  loading = false,
  error = null,
  updatingKey = null,
  onToggle,
  onRetry,
}: ServiceMatrixTableProps) {
  if (error) {
    return (
      <div className="px-5 py-12 text-center space-y-3">
        <AlertCircle
          size={24}
          aria-hidden="true"
          className="mx-auto text-[#B91C1C]"
        />
        <p className="text-xs font-semibold text-[#991B1B]">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl bg-[#0E2454] px-4 text-xs font-bold text-white transition-colors hover:bg-[#1B3B82] cursor-pointer"
        >
          <RefreshCw size={13} aria-hidden="true" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#526077] dark:border-[#243A5E] dark:bg-white/5">
            <th className="min-w-[220px] px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider">
              Bidang / Unit Kerja
            </th>
            {columns.map((column) => (
              <th
                key={column.code}
                className="min-w-[145px] px-4 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#243A5E]">
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <tr key={index}>
                <td colSpan={columns.length + 1} className="px-5 py-4">
                  <div className="h-6 animate-pulse rounded-lg bg-[#F1F5F9]" />
                </td>
              </tr>
            ))
          ) : matrix.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + 1}
                className="px-5 py-12 text-center text-[#526077]"
              >
                Data matriks layanan bidang belum tersedia.
              </td>
            </tr>
          ) : (
            matrix.map((bidang) => (
              <tr
                key={bidang.bidang_id}
                className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-white/5"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="shrink-0 rounded-md border border-[#CBD5E1] bg-[#EEF3FA] px-2 py-0.5 text-[10px] font-extrabold text-[#0E2454] dark:border-[#243A5E] dark:bg-[#1B3B82]/30 dark:text-[#93C5FD]">
                      {bidang.bidang_code}
                    </span>
                    <span className="font-bold text-[#0F172A] dark:text-white">
                      {bidang.bidang_name}
                    </span>
                  </div>
                </td>

                {columns.map((column) => {
                  const service = bidang.services.find(
                    (item) => item.code === column.code
                  );
                  if (!service) {
                    return (
                      <td
                        key={column.code}
                        className="px-4 py-3.5 text-center text-[#94A3B8]"
                      >
                        -
                      </td>
                    );
                  }

                  const key = `${bidang.bidang_id}-${service.service_id}`;
                  return (
                    <td
                      key={column.code}
                      className="px-4 py-3.5 text-center"
                    >
                      <ServiceStatusPill
                        enabled={service.is_enabled}
                        updating={updatingKey === key}
                        label={`${column.label} untuk ${bidang.bidang_code}`}
                        onClick={() =>
                          onToggle(
                            bidang.bidang_id,
                            service.service_id,
                            service.is_enabled,
                            bidang.bidang_code,
                            column.label
                          )
                        }
                      />
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
