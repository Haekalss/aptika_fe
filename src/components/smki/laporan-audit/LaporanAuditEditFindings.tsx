"use client";

import { FileText, Plus, Trash2 } from "lucide-react";
import { FindingItem } from "./LaporanAuditFindingCard";

interface LaporanAuditEditFindingsProps {
  findings: FindingItem[];
  onAddFinding: () => void;
  onRemoveFinding: (index: number) => void;
  onFindingChange: (index: number, field: keyof FindingItem, value: string) => void;
}

export function LaporanAuditEditFindings({
  findings,
  onAddFinding,
  onRemoveFinding,
  onFindingChange,
}: LaporanAuditEditFindingsProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Rincian Temuan Audit</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kelola dan edit setiap poin temuan yang ditemukan selama audit.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {findings.map((item, idx) => (
          <div key={item.id} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                  {idx + 1}
                </span>
                <h3 className="text-sm font-bold text-slate-800">Detail Temuan #{idx + 1}</h3>
              </div>

              <button
                type="button"
                onClick={() => onRemoveFinding(idx)}
                className="flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-700 transition"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hapus</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <span>Klausul / Annex Terkait</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={item.klausul_annex}
                  onChange={(e) => onFindingChange(idx, "klausul_annex", e.target.value)}
                  placeholder="contoh: A.5.15 Access Control"
                  className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <span>Kategori Temuan</span>
                  <span className="text-rose-500">*</span>
                </label>
                <select
                  value={item.kategori_temuan}
                  onChange={(e) => onFindingChange(idx, "kategori_temuan", e.target.value)}
                  className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
                >
                  <option value="Major">Major</option>
                  <option value="Minor">Minor</option>
                  <option value="OFI">OFI</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <span>Deskripsi Temuan</span>
                <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={item.deskripsi_temuan}
                onChange={(e) => onFindingChange(idx, "deskripsi_temuan", e.target.value)}
                className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <span>Rekomendasi Tindak Lanjut</span>
                <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={2}
                value={item.rekomendasi}
                onChange={(e) => onFindingChange(idx, "rekomendasi", e.target.value)}
                className="w-full text-xs bg-slate-50/50 border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAddFinding}
        className="w-full py-3 rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-600 hover:bg-emerald-50/40 text-slate-600 hover:text-emerald-700 text-xs font-semibold transition flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" />
        <span>Klik untuk menambahkan temuan baru ke daftar ini</span>
      </button>
    </div>
  );
}
