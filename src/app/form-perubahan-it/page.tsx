"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  FileText,
  Plus,
  Search,
} from "lucide-react";
import {
  AptikaBrandMark,
  SurfaceCard,
  TriColorBar,
} from "@/components/atomic";
import { Skeleton } from "@/components/ui/Skeleton";
import FormView from "@/components/perubahan-it/FormView";
import SuccessView from "@/components/perubahan-it/SuccessView";
import { getPerubahanItList } from "@/services/api";
import type {
  PerubahanItSubmission,
  PerubahanItTicket,
} from "@/components/perubahan-it/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPerubahanItTicket(value: unknown): value is PerubahanItTicket {
  return (
    isRecord(value) &&
    (typeof value.id === "number" || typeof value.id === "string") &&
    typeof value.no_rfc === "string" &&
    typeof value.status === "string"
  );
}

function extractTickets(response: unknown): PerubahanItTicket[] {
  const records = Array.isArray(response)
    ? response
    : isRecord(response) && Array.isArray(response.data)
    ? response.data
    : [];

  return records.filter(isPerubahanItTicket);
}

const STATUS_STYLES: Record<
  string,
  { badge: string; label: string }
> = {
  menunggu: {
    badge: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
    label: "Menunggu",
  },
  disetujui: {
    badge: "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]",
    label: "Disetujui",
  },
  pengerjaan: {
    badge: "bg-[#EEF3FA] text-[#1B3B82] border-[#CBD5E1]",
    label: "Pengerjaan",
  },
  selesai: {
    badge: "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]",
    label: "Selesai",
  },
  ditolak: {
    badge: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    label: "Ditolak",
  },
};

export default function PagePerubahanTI() {
  const router = useRouter();

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedData, setSubmittedData] =
    useState<PerubahanItSubmission | null>(null);
  const [tickets, setTickets] = useState<PerubahanItTicket[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response: unknown = await getPerubahanItList();
      setTickets(extractTickets(response));
    } catch (err) {
      console.error(err);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getPerubahanItList()
      .then((response: unknown) => {
        if (active) {
          setTickets(extractTickets(response));
        }
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setTickets([]);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSuccess = (data: PerubahanItSubmission) => {
    setSubmittedData(data);
    setIsSubmitted(true);
    setShowForm(false);
    void fetchTickets();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter((ticket) => {
      const rfc = (ticket.no_rfc || "").toLowerCase();
      const status = (ticket.status || "").toLowerCase();
      return rfc.includes(q) || status.includes(q);
    });
  }, [tickets, searchQuery]);

  const showingFormView =
    !isSubmitted && (showForm || (!loading && tickets.length === 0));

  return (
    <div className="min-h-dvh w-full flex flex-col bg-[#0E2454] text-[#0F172A] font-sans">
      <TriColorBar className="sticky top-0 z-50 print:hidden" />

      {/* Sticky Brand TopBar — Selaras APTIKA Tools */}
      <header className="sticky top-[3px] z-30 bg-[#0E2454] text-white border-b border-white/10 print:hidden">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-xl"
            >
              <AptikaBrandMark variant="sidebar" />
            </Link>
            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-5 w-px bg-white/15"
            />
            <span className="hidden sm:inline-block text-xs font-semibold text-[#93C5FD] truncate">
              Layanan Publik • Pengajuan RFC
            </span>
          </div>

          <Link
            href="/"
            className="h-9 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Kembali ke Login</span>
          </Link>
        </div>
      </header>

      {/* Main Workspace Canvas */}
      <main className="flex-1 bg-[#EEF2F7] rounded-t-[20px] sm:rounded-t-[24px] px-3.5 sm:px-6 py-5 sm:py-7">
        <div className="max-w-[1120px] mx-auto space-y-5">
          {/* Unified Page Header Card */}
          <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 rounded-2xl bg-[#EEF3FA] text-[#0E2454] border border-[#DCE4F0] flex items-center justify-center shrink-0">
                <FileText size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-extrabold text-[#0E2454] tracking-tight">
                  Formulir Permohonan Perubahan TI (RFC)
                </h1>
                <p className="text-xs text-[#526077] mt-0.5 leading-relaxed">
                  Ajukan permohonan perubahan layanan atau sistem TI untuk diverifikasi oleh Tim APTIKA Diskominfo Jabar.
                </p>
              </div>
            </div>

            {!isSubmitted && !loading && (
              <div className="shrink-0">
                {showingFormView && tickets.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="w-full md:w-auto h-10 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0E2454] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    <span>Lihat Daftar Permohonan</span>
                  </button>
                ) : !showingFormView ? (
                  <button
                    type="button"
                    onClick={() => setShowForm(true)}
                    className="w-full md:w-auto h-10 px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold shadow-[0_4px_12px_rgba(14,36,84,0.18)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus size={15} aria-hidden="true" />
                    <span>Buat Permohonan Baru</span>
                  </button>
                ) : null}
              </div>
            )}
          </SurfaceCard>

          {/* Content Area */}
          {isSubmitted ? (
            <SuccessView
              data={submittedData}
              onReset={() => {
                setIsSubmitted(false);
                void fetchTickets();
              }}
            />
          ) : showingFormView ? (
            <FormView onSuccess={handleSuccess} />
          ) : (
            <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0E2454]">
                    Daftar Permohonan RFC
                  </h2>
                  <p className="text-xs text-[#526077] mt-0.5">
                    Pantau status verifikasi dan pengerjaan permohonan perubahan TI.
                  </p>
                </div>

                {!loading && tickets.length > 0 && (
                  <div className="relative w-full sm:w-64">
                    <Search
                      size={14}
                      aria-hidden="true"
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari nomor RFC atau status..."
                      className="w-full h-9 pl-9 pr-3 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1B3B82] transition-colors"
                    />
                  </div>
                )}
              </div>

              <div className="p-4 sm:p-6">
                {loading ? (
                  <div
                    role="status"
                    aria-label="Memuat daftar permohonan RFC"
                    className="space-y-3"
                  >
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-[#E2E8F0] p-4 flex items-center justify-between gap-4"
                      >
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-3 w-20 rounded" />
                          <Skeleton className="h-5 w-48 rounded-md" />
                          <Skeleton className="h-5 w-24 rounded-full" />
                        </div>
                        <Skeleton className="h-9 w-28 rounded-xl shrink-0" />
                      </div>
                    ))}
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <div className="py-10 text-center space-y-1.5">
                    <p className="text-sm font-bold text-[#0E2454]">
                      Permohonan tidak ditemukan
                    </p>
                    <p className="text-xs text-[#526077]">
                      Coba ubah kata kunci pencarian atau buat permohonan baru.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
                    {filteredTickets.map((ticket) => {
                      const status =
                        STATUS_STYLES[ticket.status.toLowerCase()] ?? {
                          badge: "bg-slate-100 text-slate-700 border-slate-200",
                          label: ticket.status || "Menunggu",
                        };

                      return (
                        <div
                          key={ticket.id}
                          className="p-4 hover:bg-[#F8FAFC] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-extrabold text-[#0E2454] tabular-nums">
                                {ticket.no_rfc}
                              </span>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${status.badge}`}
                              >
                                {status.label}
                              </span>
                            </div>
                            <p className="text-xs text-[#526077]">
                              Tiket Permohonan Perubahan TI
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              router.push(
                                `/form-perubahan-it/ticket/${ticket.no_rfc}`
                              )
                            }
                            className="h-9 px-3.5 rounded-xl bg-white hover:bg-[#EEF3FA] border border-[#CBD5E1] text-[#0E2454] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                          >
                            <span>Lihat Detail</span>
                            <ChevronRight size={14} aria-hidden="true" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </SurfaceCard>
          )}
        </div>
      </main>
    </div>
  );
}
