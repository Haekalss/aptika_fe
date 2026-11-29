import { FileSpreadsheet } from "lucide-react";

export default function RiskRegisterHero({ onOpenHeader }: { onOpenHeader: () => void }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-950 p-6 md:p-8 text-white shadow-lg">
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-200 text-xs font-semibold mb-1">
            <span>Sistem Manajemen Keamanan Informasi (SMKI)</span>
            <span>/</span>
            <span className="text-white">Risk Register</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Daftar Risiko Keamanan Informasi (Risk Register)
          </h1>
          <p className="mt-2 text-xs md:text-sm text-emerald-100 max-w-2xl leading-relaxed">
            Kelola identifikasi aset, penilaian matriks risiko (Inherent, Current, Residual),
            kontrol ISO 27001, dan rencana mitigasi risiko keamanan informasi.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHeader}
            className="flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2.5 text-xs font-semibold text-white border border-white/20 transition"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-300" />
            <span>Format Export: Excel (.xlsx) / PDF / Header</span>
          </button>
        </div>
      </div>
    </div>
  );
}
