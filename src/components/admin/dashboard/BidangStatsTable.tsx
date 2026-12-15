import * as React from "react";

import type { AdminStats } from "../adminTypes";

type BidangStat = NonNullable<AdminStats["per_bidang"]>[number];

export interface BidangStatsTableProps {
  rows: BidangStat[];
  loading: boolean;
}

const HEADERS = [
  "Bidang / Unit Kerja",
  "Total",
  "Aktif",
  "Nonaktif",
  "Admin",
];

/** Organism: tabel sebaran pengguna per bidang / unit kerja. */
export function BidangStatsTable({ rows, loading }: BidangStatsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-left text-[#526077]">
            {HEADERS.map((header) => (
              <th
                key={header}
                className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F5F9]">
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <tr key={index}>
                <td colSpan={5} className="px-5 py-3.5">
                  <div className="h-5 animate-pulse rounded-lg bg-[#F1F5F9]" />
                </td>
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-5 py-12 text-center text-[#526077]">
                Data statistik per bidang belum tersedia.
              </td>
            </tr>
          ) : (
            rows.map((bidang) => (
              <tr
                key={bidang.bidang_id}
                className="transition-colors hover:bg-[#F8FAFC]"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-md border border-[#CBD5E1] bg-[#EEF3FA] px-2 py-0.5 text-[10px] font-extrabold text-[#0E2454]">
                      {bidang.bidang_code}
                    </span>
                    <span className="font-bold text-[#0F172A]">
                      {bidang.bidang_name}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3.5 font-extrabold text-[#0E2454] tabular-nums">
                  {bidang.total}
                </td>
                <td className="px-5 py-3.5 font-bold text-[#006B37] tabular-nums">
                  {bidang.active}
                </td>
                <td className="px-5 py-3.5 font-bold text-[#B91C1C] tabular-nums">
                  {bidang.inactive}
                </td>
                <td className="px-5 py-3.5 font-bold text-[#1B3B82] tabular-nums">
                  {bidang.admins}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
