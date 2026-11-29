"use client";

import {
  CheckCircle2,
  AlertCircle,
  Laptop,
  Calendar,
  FileText,
} from "lucide-react";
import { SmkiFormulirHardening } from "@/services/api";

export function HardeningDetailMetadataCard({
  selectedForm,
}: {
  selectedForm: SmkiFormulirHardening;
}) {
  return (
    <div className="lg:col-span-4 space-y-5">
      {/* Card Metadata Aset & Dokumen */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h4 className="text-[11px] font-extrabold tracking-wider uppercase text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5">
          METADATA ASET &amp; DOKUMEN
        </h4>
        <div className="space-y-3.5">
          <div>
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-1">
              NOMOR DOKUMEN
            </span>
            <div className="flex items-center gap-2 font-mono font-bold text-xs text-slate-800 dark:text-white">
              <FileText size={14} className="text-slate-400 flex-shrink-0" />
              <span>{selectedForm.no_dokumen}</span>
            </div>
          </div>

          <div>
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-1">
              JENIS ASET
            </span>
            <div className="flex items-center gap-2 font-semibold text-xs text-slate-800 dark:text-slate-200">
              <Laptop size={14} className="text-slate-400 flex-shrink-0" />
              <span>{selectedForm.jenis_aset || "-"}</span>
            </div>
          </div>

          <div>
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-1">
              MEREK / TIPE
            </span>
            <div className="font-semibold text-xs text-slate-800 dark:text-slate-200 pl-0">
              {selectedForm.merek_tipe || "-"}
            </div>
          </div>

          <div>
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-1">
              TANGGAL CHECK
            </span>
            <div className="flex items-center gap-2 font-semibold text-xs text-slate-800 dark:text-slate-200">
              <Calendar size={14} className="text-slate-400 flex-shrink-0" />
              <span>
                {selectedForm.tanggal_check
                  ? new Date(selectedForm.tanggal_check).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })
                  : "-"}
              </span>
            </div>
          </div>

          <div>
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-1">
              LOKASI
            </span>
            <div className="flex items-start gap-1.5 font-semibold text-xs text-slate-800 dark:text-slate-200">
              <span className="text-slate-400 text-xs mt-0.5">📍</span>
              <span>{selectedForm.lokasi || "-"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Ringkasan Hasil */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h4 className="text-[11px] font-extrabold tracking-wider uppercase text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5">
          RINGKASAN HASIL
        </h4>

        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 size={20} strokeWidth={2.5} />
            </div>
            <div>
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                COMPLIANCE RATE
              </span>
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {selectedForm.compliance_rate ?? "-"}%
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/60 flex items-center justify-center flex-shrink-0">
              <AlertCircle size={20} strokeWidth={2.5} />
            </div>
            <div>
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                ITEMS FAILED
              </span>
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {selectedForm.items_failed}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
