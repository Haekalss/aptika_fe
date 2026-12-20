"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Search, Wrench } from "lucide-react";
import {
  AptikaBrandMark,
  SurfaceCard,
  TriColorBar,
} from "@/components/atomic";
import { TableRowsSkeleton } from "@/components/ui/Skeleton";
import { getPerubahanItList } from "@/services/api";

interface TicketRow {
  id: number;
  no_rfc?: string;
  tanggal_permohonan?: string;
  created_at?: string;
  pemohon?: string;
  nama_perangkat_daerah?: string;
  status?: string;
}

export default function DaftarPengerjaanAdmin() {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getPerubahanItList()
      .then((data: unknown) => {
        const rows = Array.isArray(data)
          ? (data as TicketRow[])
          : Array.isArray((data as { data?: unknown })?.data)
          ? ((data as { data: TicketRow[] }).data)
          : [];
        setTickets([...rows].sort((a, b) => (b.id || 0) - (a.id || 0)));
      })
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    const dt = new Date(dateString);
    if (isNaN(dt.getTime())) return dateString;
    return dt.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter((t) =>
      [t.no_rfc, t.pemohon, t.nama_perangkat_daerah, t.status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [tickets, search]);

  return (
    <div className="min-h-dvh w-full flex flex-col bg-[#0E2454] text-[#0F172A] font-sans">
      <TriColorBar className="sticky top-0 z-50 print:hidden" />

      <header className="sticky top-[3px] z-30 bg-[#0E2454] text-white border-b border-white/10 print:hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/dashboard" className="shrink-0">
              <AptikaBrandMark variant="sidebar" />
            </Link>
            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-5 w-px bg-white/15"
            />
            <span className="hidden sm:inline-block text-xs font-semibold text-[#93C5FD] truncate">
              Pengerjaan Tiket Perubahan TI
            </span>
          </div>

          <Link
            href="/perubahan-it/dashboard"
            className="h-9 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Kembali ke Rekap</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 bg-[#EEF2F7] rounded-t-[20px] sm:rounded-t-[24px] px-3.5 sm:px-6 py-5 sm:py-6">
        <div className="max-w-[1240px] mx-auto space-y-5">
          <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#EEF3FA] text-[#0E2454] border border-[#DCE4F0] flex items-center justify-center shrink-0">
                <Wrench size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-extrabold text-[#0E2454] truncate">
                  Daftar Pengerjaan Tiket RFC
                </h1>
                <p className="text-xs text-[#526077] mt-0.5">
                  Pilih tiket perubahan TI untuk memperbarui progres pengerjaan.
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                size={14}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nomor RFC atau pemohon..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82] transition-colors"
              />
            </div>
          </SurfaceCard>

          <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f1f5fb] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wide text-[#526077]">
                    <th className="px-4 py-3">No RFC</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Pemohon</th>
                    <th className="px-4 py-3">Perangkat Daerah</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-xs text-[#334155]">
                  {loading ? (
                    <TableRowsSkeleton columns={6} rows={5} />
                  ) : filteredTickets.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-10 text-xs text-[#64748B]"
                      >
                        Belum ada tiket permohonan.
                      </td>
                    </tr>
                  ) : (
                    filteredTickets.map((ticket) => (
                      <tr
                        key={ticket.id}
                        className="hover:bg-[#F8FAFC] transition-colors"
                      >
                        <td className="px-4 py-3 font-extrabold text-[#0E2454] whitespace-nowrap tabular-nums">
                          {ticket.no_rfc || `RFC-00${ticket.id}`}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-[#526077] tabular-nums">
                          {formatDate(
                            ticket.tanggal_permohonan || ticket.created_at
                          )}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#0F172A]">
                          {ticket.pemohon || "-"}
                        </td>
                        <td className="px-4 py-3">
                          {ticket.nama_perangkat_daerah || "-"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#EEF3FA] text-[#0E2454] border border-[#CBD5E1] text-[11px] font-bold">
                            {ticket.status || "Menunggu"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(
                                `/form-perubahan-it/pengerjaan/${
                                  ticket.no_rfc || ticket.id
                                }`
                              )
                            }
                            className="h-8 px-3 rounded-lg bg-[#0E2454] hover:bg-[#1B3B82] text-white text-[11.5px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <span>Buka Pengerjaan</span>
                            <ChevronRight size={13} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </SurfaceCard>
        </div>
      </main>
    </div>
  );
}
