"use client";

import { Info, CheckCircle2 } from "lucide-react";
import TteSpecimen from "@/components/smki/TteSpecimen";
import { SmkiLaporanAudit } from "@/services/api";

function getKategoriBadgeClass(kategori?: string) {
  if (kategori === "Major") return "bg-rose-100 text-rose-700 border border-rose-200";
  if (kategori === "Minor") return "bg-amber-100 text-amber-700 border border-amber-200";
  return "bg-emerald-100 text-emerald-700 border border-emerald-200";
}

export function LaporanAuditDetailFindings({ report }: { report: SmkiLaporanAudit }) {
  const hasDetails = Boolean(report.detail_temuans && report.detail_temuans.length > 0);

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
          <Info className="w-4 h-4 text-emerald-600" />
          <span>RINCIAN TEMUAN</span>
        </div>

        {hasDetails ? (
          <div className="space-y-4">
            {report.detail_temuans!.map((item, idx) => (
              <div
                key={item.id_detail_temuan || idx}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {item.klausul_annex || `Temuan #${idx + 1}`}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getKategoriBadgeClass(
                      item.kategori_temuan
                    )}`}
                  >
                    {item.kategori_temuan || "KATEGORI"}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    DESKRIPSI TEMUAN
                  </div>
                  <p className="text-slate-700 leading-relaxed font-normal">
                    {item.deskripsi_temuan || "-"}
                  </p>
                </div>

                {item.rekomendasi && (
                  <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-1 text-xs">
                    <div className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                      REKOMENDASI
                    </div>
                    <p className="text-slate-800 leading-relaxed font-normal">
                      {item.rekomendasi}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-xs">
            Tidak ada rincian temuan pada laporan audit ini.
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>PENGESAHAN &amp; SPESIMEN TTE</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Pihak Auditor (Pemeriksa)
              </span>
              <TteSpecimen nama={report.auditor || "Auditor Internal"} width={280} />
            </div>

            <div className="space-y-3">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Pihak Auditee (Unit Kerja Terperiksa)
              </span>
              <TteSpecimen nama={report.auditee || "Pihak Auditee"} width={280} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
