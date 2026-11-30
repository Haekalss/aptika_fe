"use client";

import { FileText, Plus, Trash2 } from "lucide-react";

export interface FindingItem {
  id: string;
  tanggal_audit: string;
  kategori_temuan: string;
  klausul_annex: string;
  deskripsi_temuan: string;
  rekomendasi: string;
}

interface LaporanAuditFindingCardProps {
  findings: FindingItem[];
  standardClauses: string[];
  onAddFinding: () => void;
  onRemoveFinding: (index: number) => void;
  onFindingChange: (index: number, field: keyof FindingItem, value: string) => void;
}

export function LaporanAuditFindingCard({
  findings,
  standardClauses,
  onAddFinding,
  onRemoveFinding,
  onFindingChange,
}: LaporanAuditFindingCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
      <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
        <FileText className="w-5 h-5 text-emerald-600" />
        <h2 className="text-base font-bold text-slate-900">Rincian Temuan</h2>
      </div>

      <div className="space-y-6">
        {findings.map((item, idx) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl border border-slate-200 bg-slate-50/30 space-y-4 relative"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRemoveFinding(idx)}
                  title="Hapus Temuan"
                  className="text-rose-500 hover:text-rose-700 transition p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <h3 className="text-sm font-bold text-slate-800">Temuan {idx + 1}</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <span>Tanggal Audit</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={item.tanggal_audit}
                  onChange={(e) => onFindingChange(idx, "tanggal_audit", e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <span>Kategori</span>
                  <span className="text-rose-500">*</span>
                </label>
                <select
                  value={item.kategori_temuan}
                  onChange={(e) => onFindingChange(idx, "kategori_temuan", e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
                >
                  <option value="Major">Major</option>
                  <option value="Minor">Minor</option>
                  <option value="OFI">OFI</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <span>Klausul/Annex terkait</span>
                <span className="text-rose-500">*</span>
              </label>
              <select
                value={item.klausul_annex}
                onChange={(e) => onFindingChange(idx, "klausul_annex", e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              >
                {standardClauses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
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
                placeholder="Deskripsi lengkap :"
                className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Rekomendasi Tindak Lanjut
              </label>
              <textarea
                rows={2}
                value={item.rekomendasi}
                onChange={(e) => onFindingChange(idx, "rekomendasi", e.target.value)}
                placeholder="Rekomendasi perbaikan / tindakan korektif..."
                className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              />
            </div>
          </div>
        ))}
      </div>

      <div>
        <button
          type="button"
          onClick={onAddFinding}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white text-xs font-semibold shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Temuan</span>
        </button>
      </div>
    </div>
  );
}
