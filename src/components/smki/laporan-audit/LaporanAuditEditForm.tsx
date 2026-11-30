"use client";

import { FileText, User, FolderSync } from "lucide-react";
import { SmkiUnitKerja } from "@/services/api";

interface LaporanAuditEditFormProps {
  unitKerja: string;
  tanggalAudit: string;
  auditor: string;
  auditee: string;
  kategori: string;
  status: string;
  temuanMajor: number;
  temuanMinor: number;
  ofi: number;
  unitKerjas: SmkiUnitKerja[];
  onUnitKerjaChange: (val: string) => void;
  onTanggalAuditChange: (val: string) => void;
  onAuditorChange: (val: string) => void;
  onAuditeeChange: (val: string) => void;
  onKategoriChange: (val: string) => void;
  onStatusChange: (val: string) => void;
  onTemuanMajorChange: (val: number) => void;
  onTemuanMinorChange: (val: number) => void;
  onOfiChange: (val: number) => void;
}

export function LaporanAuditEditForm({
  unitKerja,
  tanggalAudit,
  auditor,
  auditee,
  kategori,
  status,
  temuanMajor,
  temuanMinor,
  ofi,
  unitKerjas,
  onUnitKerjaChange,
  onTanggalAuditChange,
  onAuditorChange,
  onAuditeeChange,
  onKategoriChange,
  onStatusChange,
  onTemuanMajorChange,
  onTemuanMinorChange,
  onOfiChange,
}: LaporanAuditEditFormProps) {
  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
          <FileText className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">Informasi Dasar Laporan</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <span>Tanggal Audit Internal</span>
              <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={tanggalAudit}
              onChange={(e) => onTanggalAuditChange(e.target.value)}
              className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
            />
          </div>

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

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <span>Kategori</span>
              <span className="text-rose-500">*</span>
            </label>
            <select
              value={kategori}
              onChange={(e) => onKategoriChange(e.target.value)}
              className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
            >
              <option value="Kategori">Kategori</option>
              <option value="Akses Kontrol">Akses Kontrol</option>
              <option value="Keamanan Jaringan">Keamanan Jaringan</option>
              <option value="Pengelolaan Aset">Pengelolaan Aset</option>
              <option value="Kriptografi">Kriptografi</option>
              <option value="Keamanan Fisik">Keamanan Fisik</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <span>Status Laporan</span>
              <span className="text-rose-500">*</span>
            </label>
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
            >
              <option value="Draft">Draft</option>
              <option value="Sedang Ditinjau">Sedang Ditinjau</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
          <FolderSync className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">Ringkasan Jumlah Temuan</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Temuan Major</label>
            <input
              type="number"
              min="0"
              value={temuanMajor}
              onChange={(e) => onTemuanMajorChange(parseInt(e.target.value) || 0)}
              className="w-full text-sm font-bold text-rose-600 bg-rose-50/30 border border-rose-200 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-rose-500 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Temuan Minor</label>
            <input
              type="number"
              min="0"
              value={temuanMinor}
              onChange={(e) => onTemuanMinorChange(parseInt(e.target.value) || 0)}
              className="w-full text-sm font-bold text-amber-600 bg-amber-50/30 border border-amber-200 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-amber-500 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">OFI</label>
            <input
              type="number"
              min="0"
              value={ofi}
              onChange={(e) => onOfiChange(parseInt(e.target.value) || 0)}
              className="w-full text-sm font-bold text-emerald-600 bg-emerald-50/30 border border-emerald-200 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-500 transition"
            />
          </div>
        </div>
      </div>
    </>
  );
}
