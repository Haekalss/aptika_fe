import React, { memo } from "react";
import { X, Server, FileDown } from "lucide-react";
import { LaporanKerusakanItem } from "@/services/api";
import { StatusBadge } from "../atoms/StatusBadge";
import { DetailInfoGrid } from "../molecules/DetailInfoGrid";
import { DetailTandaTangan } from "../molecules/DetailTandaTangan";
import { DetailValidationBox } from "../molecules/DetailValidationBox";
import { DetailHistoryList } from "../molecules/DetailHistoryList";

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: LaporanKerusakanItem | null;
  onValidate?: (valid: boolean, catatan: string) => void;
  isSupervisor?: boolean;
  onExport?: (report: LaporanKerusakanItem) => void;
}

export const DetailModal = memo(({
  isOpen,
  onClose,
  report,
  onValidate,
  isSupervisor = false,
  onExport,
}: DetailModalProps) => {
  const [catatanValidasi, setCatatanValidasi] = React.useState("");

  if (!isOpen || !report) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">{report.nama_aset}</h3>
                <StatusBadge status={report.status} />
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                {report.nomor_laporan} • {report.kode_aset || "Aset DC"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <DetailInfoGrid report={report} />

          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">
                Gejala Kerusakan
              </h4>
              <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-100 text-xs text-rose-900 leading-relaxed font-medium">
                {report.jenis_kerusakan}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">
                Dugaan Penyebab
              </h4>
              <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-100 text-xs text-amber-900 leading-relaxed">
                {report.penyebab || "Belum ada keterangan penyebab."}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5">
                Uraian Tindakan Perbaikan
              </h4>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed">
                {report.uraian_tindakan || "Belum ada tindakan yang dicatat."}
              </div>
            </div>
          </div>

          <DetailTandaTangan report={report} />

          {isSupervisor && report.status === "Selesai" && onValidate && (
            <DetailValidationBox
              catatanValidasi={catatanValidasi}
              onCatatanChange={setCatatanValidasi}
              onValidate={onValidate}
            />
          )}

          {report.histories && report.histories.length > 0 && (
            <DetailHistoryList histories={report.histories} />
          )}
        </div>

        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between rounded-b-2xl">
          <div>
            {onExport && (
              report.status === "Closed" ? (
                <button
                  type="button"
                  onClick={() => onExport(report)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-emerald-600 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-semibold shadow-sm transition"
                >
                  <FileDown className="w-4 h-4 text-emerald-700" />
                  <span>Export</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-400 text-xs font-medium cursor-not-allowed"
                    title="Dokumen hanya dapat diekspor setelah disahkan (Closed) oleh Supervisor"
                  >
                    <FileDown className="w-4 h-4 text-slate-400" />
                    <span>Export</span>
                  </button>
                  <span className="text-[11px] text-amber-700 hidden sm:inline">
                    * Hanya dapat diekspor setelah disahkan
                  </span>
                </div>
              )
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
});

DetailModal.displayName = "DetailModal";
