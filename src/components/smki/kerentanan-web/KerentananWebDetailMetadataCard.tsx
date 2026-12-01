"use client";

import { CheckCircle2, AlertCircle, Building2, Calendar, FileText, User } from "lucide-react";
import { SmkiKerentananWeb } from "@/services/api";
import { formatTanggalCetak } from "./kerentananWebUtils";

export function KerentananWebDetailMetadataCard({ selectedForm }: { selectedForm: SmkiKerentananWeb }) {
  return (
    <div className="lg:col-span-4 space-y-5">
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h4 className="text-[11px] font-extrabold tracking-wider uppercase text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5">
          METADATA PENILAIAN APLIKASI
        </h4>
        <div className="space-y-3 text-xs">
          <div>
            <span className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5">NOMOR DOKUMEN</span>
            <div className="flex items-center gap-2 font-mono font-bold text-slate-800 dark:text-white">
              <FileText size={14} className="text-slate-400" />
              <span>{selectedForm.no_dokumen}</span>
            </div>
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5">NAMA INSTANSI</span>
            <div className="flex items-start gap-2 font-semibold text-slate-800 dark:text-slate-200">
              <Building2 size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
              <span>{selectedForm.nama_instansi || "-"}</span>
            </div>
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5">NAMA APLIKASI</span>
            <div className="font-bold text-slate-900 dark:text-white">{selectedForm.nama_aplikasi}</div>
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5">PIC &amp; JABATAN</span>
            <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
              <User size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-semibold">{selectedForm.pic || "-"}</div>
                <div className="text-[11px] text-slate-400">{selectedForm.jabatan || "-"}</div>
              </div>
            </div>
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5">TANGGAL PENILAIAN</span>
            <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
              <Calendar size={14} className="text-slate-400" />
              <span>{formatTanggalCetak(selectedForm.tanggal_penilaian)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <h4 className="text-[11px] font-extrabold tracking-wider uppercase text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5">
          RINGKASAN KEPATUHAN
        </h4>
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase">KEPATUHAN (DONE / APPLICABLE)</span>
            <span className="text-xl font-black text-slate-900 dark:text-white">
              {selectedForm.compliance_rate ?? 0}%
            </span>
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center">
            <AlertCircle size={20} />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase">RINCIAN STATUS ITEM</span>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {selectedForm.items_done} Done · {selectedForm.items_not_done} Not Done · {selectedForm.items_na} N/A
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
