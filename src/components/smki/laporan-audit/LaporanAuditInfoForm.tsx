"use client";

import { FileText, User } from "lucide-react";
import { SmkiUnitKerja } from "@/services/api";

interface LaporanAuditInfoFormProps {
  temuanMajor: string;
  temuanMinor: string;
  ofi: string;
  unitKerja: string;
  auditor: string;
  auditee: string;
  unitKerjas: SmkiUnitKerja[];
  onTemuanMajorChange: (val: string) => void;
  onTemuanMinorChange: (val: string) => void;
  onOfiChange: (val: string) => void;
  onUnitKerjaChange: (val: string) => void;
  onAuditorChange: (val: string) => void;
  onAuditeeChange: (val: string) => void;
}

export function LaporanAuditInfoForm({
  temuanMajor,
  temuanMinor,
  ofi,
  unitKerja,
  auditor,
  auditee,
  unitKerjas,
  onTemuanMajorChange,
  onTemuanMinorChange,
  onOfiChange,
  onUnitKerjaChange,
  onAuditorChange,
  onAuditeeChange,
}: LaporanAuditInfoFormProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
      <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
        <FileText className="w-5 h-5 text-emerald-600" />
        <h2 className="text-base font-bold text-slate-900">Informasi Laporan Audit</h2>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Temuan Major</label>
            <input
              type="number"
              min="0"
              value={temuanMajor}
              onChange={(e) => onTemuanMajorChange(e.target.value)}
              placeholder="Jumlah total temuan"
              className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Temuan Minor</label>
            <input
              type="number"
              min="0"
              value={temuanMinor}
              onChange={(e) => onTemuanMinorChange(e.target.value)}
              placeholder="Jumlah total temuan"
              className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">OFI</label>
          <input
            type="number"
            min="0"
            value={ofi}
            onChange={(e) => onOfiChange(e.target.value)}
            placeholder="Jumlah total rekomendasi/peluang peningkatan"
            className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
            <span>Unit Kerja</span>
            <span className="text-rose-500">*</span>
          </label>
          <select
            value={unitKerja}
            onChange={(e) => onUnitKerjaChange(e.target.value)}
            className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
          >
            <option value="">-- Pilih Unit Kerja --</option>
            {unitKerjas.map((uk) => (
              <option key={uk.id_unit_kerja} value={uk.nama_unit_kerja}>
                {uk.nama_unit_kerja}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <span>Auditor</span>
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={auditor}
                onChange={(e) => onAuditorChange(e.target.value)}
                placeholder="Nama Auditor"
                className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl pl-9 pr-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              />
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <span>Auditee (Pihak Diaudit)</span>
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={auditee}
                onChange={(e) => onAuditeeChange(e.target.value)}
                placeholder="Nama Auditee / Penanggung Jawab"
                className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl pl-9 pr-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              />
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
