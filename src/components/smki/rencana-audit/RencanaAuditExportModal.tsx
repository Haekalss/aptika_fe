import { FileDown, Loader2, Printer, X } from "lucide-react";
import type { DetailAuditItem, RencanaAuditLookupData } from "@/services/api";
import { formatTanggalSingkat } from "@/utils/smkiRencanaAuditPdf";
import TteSpecimen from "@/components/smki/TteSpecimen";

interface RencanaAuditExportModalProps {
  items: DetailAuditItem[];
  lookups: RencanaAuditLookupData;
  pdfLeadAuditor: string;
  pdfLeadAuditorNip: string;
  isExportingPdf: boolean;
  onClose: () => void;
  onExportPdf: () => void;
}

export default function RencanaAuditExportModal({
  items, lookups, pdfLeadAuditor, pdfLeadAuditorNip, isExportingPdf, onClose, onExportPdf,
}: RencanaAuditExportModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#ecfdf5] text-[#059669] flex items-center justify-center flex-shrink-0">
              <Printer size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Pratinjau Dokumen Cetak (FR-005-SMKI Formulir Rencana Audit)
              </h3>
              <p className="text-[11px] text-slate-500">
                Format resmi 100% presisi sesuai standar dokumen ISO 27001 Diskominfo Jawa Barat
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto bg-slate-100 flex justify-center">
          <div className="w-full max-w-[210mm] min-h-[260mm] bg-white p-8 sm:p-10 shadow-md border border-slate-300 font-sans text-slate-900 flex flex-col justify-between">
            <div>
              <div className="w-full border border-black mb-4 flex items-stretch">
                <div className="w-36 p-2.5 border-r border-black flex flex-col items-center justify-center text-center">
                  <img src="/logo-diskominfo-jabar.png" alt="Logo Diskominfo Provinsi Jawa Barat" className="w-14 h-auto object-contain max-h-20" />
                </div>
                <div className="flex-1 p-3 border-r border-black flex items-center justify-center text-center">
                  <h2 className="text-base sm:text-lg font-bold text-black tracking-normal">Formulir Rencana Audit</h2>
                </div>
                <div className="w-56 text-[10px] text-black divide-y divide-black flex flex-col justify-between">
                  <div className="grid grid-cols-[85px_10px_1fr] p-1.5 items-center">
                    <span className="font-normal">No. Dokumen</span><span>:</span>
                    <span className="font-normal">{lookups.default_meta.no_dokumen}</span>
                  </div>
                  <div className="grid grid-cols-[85px_10px_1fr] p-1.5 items-center">
                    <span className="font-normal">No. Revisi</span><span>:</span>
                    <span className="font-normal">{lookups.default_meta.no_revisi}</span>
                  </div>
                  <div className="grid grid-cols-[85px_10px_1fr] p-1.5 items-center">
                    <span className="font-normal">Tanggal Berlaku</span><span>:</span>
                    <span className="font-normal">{lookups.default_meta.tanggal_berlaku || "-"}</span>
                  </div>
                </div>
              </div>

              <table className="w-full text-left text-[11px] border border-black border-collapse">
                <thead>
                  <tr className="border-b border-black text-black font-bold text-center bg-white">
                    <th rowSpan={2} className="p-2 border-r border-black w-10 text-center align-middle">No</th>
                    <th rowSpan={2} className="p-2 border-r border-black text-center align-middle">Persyaratan/Kontrol/Prosedur SMKI</th>
                    <th colSpan={2} className="p-1.5 border-b border-r border-black text-center">Auditee</th>
                    <th rowSpan={2} className="p-2 border-r border-black w-24 text-center align-middle">Tanggal<br />Audit</th>
                    <th rowSpan={2} className="p-2 w-32 text-center align-middle">Auditor</th>
                  </tr>
                  <tr className="border-b border-black text-black font-bold text-center bg-white">
                    <th className="p-1.5 border-r border-black w-36 text-center">Bidang</th>
                    <th className="p-1.5 border-r border-black w-32 text-center">Lokasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black">
                  {items.map((item, idx) => (
                    <tr key={idx} className="border-b border-black">
                      <td className="p-2 text-center border-r border-black align-top font-normal">{idx + 1}</td>
                      <td className="p-2 border-r border-black align-top font-normal">{item.kontrol_SMKI}</td>
                      <td className="p-2 border-r border-black align-top font-normal">{item.bidang_nama}</td>
                      <td className="p-2 border-r border-black align-top font-normal">{item.lokasi_nama}</td>
                      <td className="p-2 border-r border-black text-center align-top font-normal whitespace-nowrap">{formatTanggalSingkat(item.tanggal_audit)}</td>
                      <td className="p-2 align-top font-normal">{item.auditor_nama}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-8">
              <div className="text-left text-xs font-sans text-black max-w-xs">
                <p className="leading-tight">Mengetahui,</p>
                <p className="leading-tight font-medium">Auditor</p>
                {(pdfLeadAuditorNip || pdfLeadAuditor) && pdfLeadAuditorNip !== "-" ? (
                  <div className="flex justify-start">
                    <TteSpecimen nip={pdfLeadAuditorNip !== "-" ? pdfLeadAuditorNip : undefined} nama={pdfLeadAuditor} width={150} />
                  </div>
                ) : (
                  <div className="mb-16" />
                )}
                <p className="font-normal tracking-wide">
                  {pdfLeadAuditor ? `( ${pdfLeadAuditor} )` : "(............................................)"}
                </p>
                {pdfLeadAuditorNip && pdfLeadAuditorNip !== "-" && (
                  <p className="text-[10px] text-slate-600 mt-0.5">NIP. {pdfLeadAuditorNip}</p>
                )}
              </div>

              <div className="mt-10 pt-2 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-500 italic">
                <span>*Klasifikasi: Internal*</span>
                <span className="not-italic text-slate-400">Page 1 of 1</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-3 bg-white">
          <span className="text-xs text-slate-500">
            Total <strong>{items.length}</strong> butir rencana audit tercantum dalam formulir ini.
          </span>
          <div className="flex items-center gap-2.5">
            <button onClick={onClose} className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors">
              Tutup
            </button>
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors">
              <Printer size={14} className="text-slate-600" />
              <span>Print Pratinjau</span>
            </button>
            <button
              onClick={onExportPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-lg bg-[#059669] hover:bg-[#047857] text-white shadow-2xs transition-colors disabled:opacity-50"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Memproses PDF...</span>
                </>
              ) : (
                <>
                  <FileDown size={14} />
                  <span>Unduh PDF Resmi</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
