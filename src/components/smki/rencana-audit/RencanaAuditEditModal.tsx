import React from "react";
import { Calendar, FileText, Info, Loader2, MapPin, X } from "lucide-react";
import type { DetailAuditItem, RencanaAuditLookupData } from "@/services/api";

interface RencanaAuditEditModalProps {
  editingItem: DetailAuditItem;
  lookups: RencanaAuditLookupData;
  isManualClause: boolean;
  setIsManualClause: (v: boolean) => void;
  kontrol: string;
  setKontrol: (v: string) => void;
  bidangId: string;
  setBidangId: (v: string) => void;
  lokasiText: string;
  setLokasiText: (v: string) => void;
  tanggal: string;
  setTanggal: (v: string) => void;
  auditorId: string;
  setAuditorId: (v: string) => void;
  status: "SCHEDULED" | "IN PROGRESS" | "PENDING" | "COMPLETED";
  setStatus: (v: "SCHEDULED" | "IN PROGRESS" | "PENDING" | "COMPLETED") => void;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function RencanaAuditEditModal({
  editingItem, lookups, isManualClause, setIsManualClause,
  kontrol, setKontrol, bidangId, setBidangId,
  lokasiText, setLokasiText, tanggal, setTanggal,
  auditorId, setAuditorId, status, setStatus,
  submitting, onClose, onSubmit,
}: RencanaAuditEditModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        <div className="bg-[#111827] text-white p-5 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#064e3b] text-emerald-400 flex items-center justify-center flex-shrink-0">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-snug">Edit Data Rencana Audit</h3>
              <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide mt-0.5">
                {editingItem.kode_prosedur || "A.5.1"} {editingItem.kontrol_SMKI.split("-")[0]?.toUpperCase()}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46]">
            <Info size={15} className="text-[#059669] mt-0.5 flex-shrink-0" />
            <span className="text-[11px] text-[#047857] leading-relaxed">
              Anda sedang mengubah jadwal audit untuk Klausul {editingItem.kontrol_SMKI.split("-")[0] || "A.5.1"}. Pastikan ketersediaan waktu auditee sebelum menyimpan perubahan.
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-bold text-slate-700 text-[10px] uppercase tracking-wider">
                PERSYARATAN / KONTROL / PROSEDUR SMKI <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setIsManualClause(!isManualClause)}
                className="text-[10px] font-bold text-[#059669] hover:underline uppercase"
              >
                {isManualClause ? "PILIH DAFTAR" : "+ PILIH BARU"}
              </button>
            </div>

            {isManualClause ? (
              <textarea
                rows={2}
                value={kontrol}
                onChange={(e) => setKontrol(e.target.value)}
                className="w-full p-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            ) : (
              <select
                value={kontrol}
                onChange={(e) => setKontrol(e.target.value)}
                className="w-full p-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value={kontrol}>{kontrol}</option>
                {lookups.standard_clauses
                  .filter((sc) => sc !== kontrol)
                  .map((sc, i) => (
                    <option key={i} value={sc}>{sc}</option>
                  ))}
              </select>
            )}
            <p className="text-[10px] text-slate-400 mt-1 italic">
              Pilih standar ISO 27001 atau kebijakan internal yang akan dievaluasi dalam audit ini.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-bold text-slate-700 text-[10px] uppercase tracking-wider mb-1.5">
                BIDANG AUDITEE <span className="text-red-500">*</span>
              </label>
              <select
                value={bidangId}
                onChange={(e) => setBidangId(e.target.value)}
                className="w-full p-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {lookups.bidang_auditee.map((b) => (
                  <option key={b.id_bidang_auditee} value={b.id_bidang_auditee}>
                    {b.bidang_auditee}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 text-[10px] uppercase tracking-wider mb-1.5">
                LOKASI AUDITEE <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={lokasiText}
                  onChange={(e) => setLokasiText(e.target.value)}
                  placeholder="Ruang Server Gedung B Diskominfo"
                  className="w-full pl-7 pr-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-bold text-slate-700 text-[10px] uppercase tracking-wider mb-1.5">
                TANGGAL AUDIT <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full pl-7 pr-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 text-[10px] uppercase tracking-wider mb-1.5">
                AUDITOR <span className="text-red-500">*</span>
              </label>
              <select
                value={auditorId}
                onChange={(e) => setAuditorId(e.target.value)}
                className="w-full p-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {lookups.auditors.map((a) => (
                  <option key={a.id_auditor} value={a.id_auditor}>
                    {a.nama_auditor}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 text-[10px] uppercase tracking-wider mb-1.5">
              STATUS AUDIT
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "SCHEDULED" | "IN PROGRESS" | "PENDING" | "COMPLETED")}
              className="w-full p-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 font-semibold"
            >
              <option value="SCHEDULED">SCHEDULED</option>
              <option value="IN PROGRESS">IN PROGRESS</option>
              <option value="PENDING">PENDING</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-lg bg-[#059669] hover:bg-[#047857] text-white shadow-2xs transition-colors disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <FileText size={13} />
                  <span>Simpan Perubahan</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
