"use client";

import { Fragment } from "react";
import { Edit3, Printer, Trash2 } from "lucide-react";
import { SmkiFr042Rekomendasi } from "@/services/api";
import { formatTanggalCetak, renderStatusBadge } from "./fr042Utils";

interface Props {
  isOpen: boolean;
  selectedForm: SmkiFr042Rekomendasi | null;
  onClose: () => void;
  onOpenEdit: (form: SmkiFr042Rekomendasi) => void;
  onOpenPrintModal: (form: SmkiFr042Rekomendasi) => void;
  onOpenDelete: () => void;
}

export default function Fr042DetailModal({ isOpen, selectedForm, onClose, onOpenEdit, onOpenPrintModal, onOpenDelete }: Props) {
  if (!isOpen || !selectedForm) return null;
  const items = selectedForm.items || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-6xl my-6 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b flex flex-wrap justify-between items-center gap-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">SMKI · FR-042 · Rekomendasi Minimum Keamanan</div>
            <h2 className="text-lg font-extrabold flex items-center gap-2">{selectedForm.no_dokumen} — {selectedForm.nama_aplikasi} {renderStatusBadge(selectedForm.status)}</h2>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="px-3 py-1.5 rounded-xl border text-xs font-bold">← Kembali</button>
            <button type="button" onClick={() => { onClose(); onOpenEdit(selectedForm); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold"><Edit3 size={13} />Edit</button>
            <button type="button" onClick={() => { onClose(); onOpenPrintModal(selectedForm); }} className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-bold"><Printer size={13} />Cetak &amp; DOCX</button>
            <button type="button" onClick={onOpenDelete} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold"><Trash2 size={13} />Hapus</button>
          </div>
        </div>
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border">
            <div><span className="text-[10px] text-slate-400 block font-bold">INSTANSI</span><strong>{selectedForm.nama_instansi || "-"}</strong></div>
            <div><span className="text-[10px] text-slate-400 block font-bold">PIC / JABATAN</span><strong>{selectedForm.pic || "-"}</strong><div className="text-[11px] text-slate-400">{selectedForm.jabatan || "-"}</div></div>
            <div><span className="text-[10px] text-slate-400 block font-bold">TANGGAL</span><strong>{formatTanggalCetak(selectedForm.tanggal_penilaian)}</strong></div>
            <div><span className="text-[10px] text-slate-400 block font-bold">KEPATUHAN</span><strong className="text-emerald-600">{selectedForm.compliance_rate ?? 0}%</strong></div>
            <div><span className="text-[10px] text-slate-400 block font-bold">RINCIAN</span><strong>{selectedForm.items_done} Done · {selectedForm.items_not_done} Not · {selectedForm.items_na} N/A</strong></div>
          </div>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-left border-collapse">
              <thead><tr className="bg-[#0f2540] text-white text-[10px] uppercase"><th className="p-2.5 w-10 text-center">No</th><th className="p-2.5">Rekomendasi Minimum Keamanan</th><th className="p-2.5 w-28 text-center">Status</th><th className="p-2.5 w-52">Evidence</th></tr></thead>
              <tbody className="divide-y">
                {items.map((it, idx) => {
                  const prev = idx > 0 ? items[idx - 1] : null;
                  const isNewCat = !prev || prev.kode_kategori !== it.kode_kategori;
                  return (
                    <Fragment key={it.id ?? idx}>
                      {isNewCat && <tr className="bg-violet-50/70 dark:bg-violet-950/40 font-extrabold text-[11px]"><td className="p-2 text-center">{it.kode_kategori}</td><td colSpan={3} className="p-2 uppercase">{it.nama_kategori}</td></tr>}
                      <tr><td className="p-2 text-center text-slate-400">{it.no_item}</td><td className="p-2">{it.rekomendasi}</td><td className="p-2 text-center font-bold">☒ {it.checklist_penerapan}</td><td className="p-2">{it.evidence || "-"}</td></tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
