import { Clock, ShieldCheck, CheckCircle } from "lucide-react";
import { LaporanKerusakanItem } from "@/services/api";
import TteSpecimen from "@/components/smki/TteSpecimen";

interface DetailTandaTanganProps {
  report: LaporanKerusakanItem;
}

export function DetailTandaTangan({ report }: DetailTandaTanganProps) {
  const isClosed = report.status === "Closed";

  return (
    <>
      <div>
        <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-2">
          Tanda Tangan & Otorisasi Dokumen
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Disusun Oleh (Pelapor)
            </span>
            <p className="text-[11px] text-slate-500">
              Tanggal Lapor: {report.tanggal}, {report.jam}
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                <CheckCircle className="w-3 h-3 text-emerald-700" />
                Tercatat Sistem
              </span>
            </div>
            <div className="pt-2">
              <TteSpecimen nama={report.pelapor_nama || "Teknisi Data Center"} width={280} />
            </div>
          </div>

          <div
            className={`p-3.5 rounded-xl border space-y-1 ${
              isClosed
                ? "border-emerald-200 bg-emerald-50/50"
                : "border-amber-200 bg-amber-50/40"
            }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Mengetahui (Supervisor / Pejabat)
            </span>
            <p className="text-[11px] text-slate-500">
              {isClosed && report.validated_at
                ? `Disahkan pada: ${new Date(report.validated_at).toLocaleString("id-ID")}`
                : "Status: Menunggu Pengesahan Resmi"}
            </p>
            <div className="pt-1">
              {isClosed ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-600 text-white">
                  <ShieldCheck className="w-3 h-3" />
                  Disahkan & Sah (Closed)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800">
                  <Clock className="w-3 h-3 text-amber-700" />
                  Draft / Menunggu Validasi
                </span>
              )}
            </div>
            <div className="pt-2">
              <TteSpecimen nama={report.supervisor_nama || "Supervisor SMKI"} width={280} />
              {!isClosed && (
                <span className="text-[10px] text-amber-700/80 italic block mt-1">
                  * Pratinjau spesimen TTE (resmi disahkan saat status Closed).
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {isClosed && report.catatan_validasi && (
        <div className="p-3.5 rounded-xl bg-purple-50/80 border border-purple-200 text-xs">
          <div className="flex items-center gap-2 text-purple-900 font-bold mb-1">
            <ShieldCheck className="w-4 h-4 text-purple-700" />
            <span>Catatan Pengesahan Supervisor ({report.supervisor_nama || "Supervisor SMKI"}):</span>
          </div>
          <p className="text-purple-800 leading-relaxed font-medium">
            &ldquo;{report.catatan_validasi}&rdquo;
          </p>
        </div>
      )}
    </>
  );
}
