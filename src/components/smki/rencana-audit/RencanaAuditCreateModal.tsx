import React from "react";
import { Calendar, FileText, Info, Loader2, MapPin, X } from "lucide-react";
import type { RencanaAuditLookupData } from "@/services/api";

interface RencanaAuditCreateModalProps {
  lookups: RencanaAuditLookupData;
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
  catatan: string;
  setCatatan: (v: string) => void;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function RencanaAuditCreateModal({
  lookups, kontrol, setKontrol, bidangId, setBidangId,
  lokasiText, setLokasiText, tanggal, setTanggal,
  auditorId, setAuditorId, catatan, setCatatan,
  submitting, onClose, onSubmit,
}: RencanaAuditCreateModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-start justify-between p-5 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#ecfdf5] text-[#059669] flex items-center justify-center flex-shrink-0">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Tambah Data Rencana Audit</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Lengkapi formulir di bawah untuk membuat jadwal audit baru.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46]">
            <Info size={15} className="text-[#059669] mt-0.5 flex-shrink-0" />
            <div>
              <strong className="block font-bold text-xs">Informasi Kepatuhan</strong>
              <span className="text-[11px] text-[#047857] leading-relaxed">
                Pastikan klausul SMKI yang dipilih sesuai dengan ruang lingkup sertifikasi instansi terkait.
              </span>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 text-[10px] uppercase tracking-wider mb-1.5">
              PERSYARATAN / KONTROL / PROSEDUR SMKI <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={kontrol}
              onChange={(e) => setKontrol(e.target.value)}
              placeholder="Contoh: A.5 Kendali Organisasi, ISO 27001:2022 Klausul 5.1..."
              className="w-full p-2.5 text-xs rounded-lg border border-slate-200 bg-slate-50/50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <p className="text-[10px] text-slate-400 mt-1 italic">
              Sebutkan klausul standar ISO atau kontrol internal yang akan diaudit.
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
                <option value="">Pilih Bidang Auditee</option>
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
                  placeholder="Gedung A, Lantai 3, Ruang Rapat"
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
                <option value="">Pilih Auditor Internal</option>
                {lookups.auditors.map((a) => (
                  <option key={a.id_auditor} value={a.id_auditor}>
                    {a.nama_auditor}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-500 uppercase">
                OPSIONAL
              </span>
              <label className="font-semibold text-slate-700 text-xs">Catatan Tambahan</label>
            </div>
            <textarea
              rows={2}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Misal: Kebutuhan akses remote server, wawancara admin..."
              className="w-full p-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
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
                  <span>Simpan Data</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
