import * as React from "react";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";

import { SurfaceCard } from "@/components/atomic";

/** Organism: notice card untuk Admin Bidang (tanpa akses audit log global). */
export function AdminBidangNotice() {
  return (
    <SurfaceCard className="flex flex-col justify-between gap-4 border-[#DCE4F0] p-5 shadow-[0_6px_22px_rgba(14,36,84,0.06)] sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-start gap-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
          <Info size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-extrabold text-[#0E2454]">
            Ruang Kelola Admin Bidang
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#526077]">
            Audit Trail Log dan matriks layanan lintas unit kerja dikelola oleh
            Super Admin. Anda dapat mengelola akun pegawai di unit kerja Anda
            melalui menu Manajemen Pengguna.
          </p>
        </div>
      </div>

      <Link
        href="/admin/users"
        className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0E2454] px-4 text-xs font-bold text-white transition-colors hover:bg-[#1B3B82] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
      >
        <span>Buka Manajemen Pengguna</span>
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </SurfaceCard>
  );
}
