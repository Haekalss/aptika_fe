import * as React from "react";
import { ShieldAlert } from "lucide-react";

import { SurfaceCard } from "@/components/atomic";

/** Molecule: kartu "Akses Terbatas" untuk non-Super Admin. */
export function MatrixAccessNotice() {
  return (
    <SurfaceCard className="space-y-2.5 border-[#DCE4F0] p-10 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#92400E]">
        <ShieldAlert size={22} aria-hidden="true" />
      </span>
      <h1 className="text-sm font-extrabold text-[#0E2454]">Akses Terbatas</h1>
      <p className="mx-auto max-w-md text-xs text-[#526077]">
        Konfigurasi Matriks Layanan Bidang hanya tersedia untuk Super Admin.
      </p>
    </SurfaceCard>
  );
}
