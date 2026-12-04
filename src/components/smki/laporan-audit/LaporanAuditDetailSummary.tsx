"use client";

import { FileText, Building2, User, Calendar, Tag, Shield } from "lucide-react";
import { SmkiLaporanAudit } from "@/services/api";

interface LaporanAuditDetailSummaryProps {
  report: SmkiLaporanAudit;
  formatTanggalIndo: (dateStr?: string) => string;
}

export function LaporanAuditDetailSummary({
  report,
  formatTanggalIndo,
}: LaporanAuditDetailSummaryProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
      <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
        <FileText className="w-5 h-5 text-emerald-600" />
        <h2 className="text-base font-bold text-slate-900">Hasil Audit dan Tindak Lanjut</h2>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              TEMUAN MAJOR
            </div>
            <div className="text-2xl font-black text-rose-600">{report.temuan_major}</div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              TEMUAN MINOR
            </div>
            <div className="text-2xl font-black text-amber-600">{report.temuan_minor}</div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              OFI
            </div>
            <div className="text-2xl font-black text-emerald-600">{report.ofi}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              UNIT KERJA
            </div>
            <div className="text-xs font-bold text-slate-800">
              {report.nama_unit_kerja || report.unit_kerja?.nama_unit_kerja || "-"}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              AUDITOR
            </div>
            <div className="text-xs font-bold text-slate-800">{report.auditor || "-"}</div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              AUDITEE
            </div>
            <div className="text-xs font-bold text-slate-800">{report.auditee || "-"}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              TANGGAL AUDIT INTERNAL
            </div>
            <div className="text-xs font-bold text-slate-800">
              {formatTanggalIndo(report.tanggal_audit)}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              KATEGORI
            </div>
            <div className="text-xs font-bold text-slate-800">{report.kategori || "Kategori"}</div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              KLAUSUL/ANNEX TERKAIT
            </div>
            <div className="text-xs font-bold text-slate-800 truncate">
              {report.klausul_annex || "Multi-Clause (Lihat Rincian)"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
