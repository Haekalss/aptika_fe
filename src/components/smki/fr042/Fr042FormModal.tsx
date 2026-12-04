"use client";

import React, { Fragment } from "react";
import { ShieldCheck, X } from "lucide-react";
import { Fr042CheckboxStatus, Fr042LookupPayload } from "@/services/api";
import { computeFr042Summary, Fr042FormData } from "./fr042Utils";

interface Props {
  isOpen: boolean;
  isEditMode: boolean;
  isSubmitting: boolean;
  lookupData: Fr042LookupPayload;
  formData: Fr042FormData;
  setFormData: React.Dispatch<React.SetStateAction<Fr042FormData>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const OPTS: Fr042CheckboxStatus[] = ["Done", "Not Done", "N/A"];

export default function Fr042FormModal({ isOpen, isEditMode, isSubmitting, lookupData, formData, setFormData, onClose, onSubmit }: Props) {
  if (!isOpen) return null;
  const summary = computeFr042Summary(formData.items);

  const handleSelectApp = (val: string) => {
    const id = val ? Number(val) : null;
    const found = lookupData.applications.find((a) => a.id === id);
    setFormData((p) => ({
      ...p,
      aplikasi_id: id,
      nama_aplikasi: found ? found.nama_sistem : p.nama_aplikasi,
      nama_instansi: found?.pemilik ? found.pemilik : p.nama_instansi,
    }));
  };

  const handlePic = (val: string) => {
    const found = lookupData.pegawais.find((p) => p.nama.toLowerCase() === val.trim().toLowerCase());
    setFormData((p) => ({ ...p, pic: val, jabatan: found?.jabatan || p.jabatan }));
  };

  const setItemStatus = (idx: number, status: Fr042CheckboxStatus) => {
    setFormData((p) => {
      const next = [...p.items];
      next[idx] = { ...next[idx], checklist_penerapan: status };
      return { ...p, items: next };
    });
  };

  const setItemEvidence = (idx: number, evidence: string) => {
    setFormData((p) => {
      const next = [...p.items];
      next[idx] = { ...next[idx], evidence };
      return { ...p, items: next };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <form onSubmit={onSubmit} className="w-full max-w-6xl my-6 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[94vh] flex flex-col">
        <div className="px-6 py-3.5 bg-gradient-to-r from-violet-950 via-purple-900 to-indigo-900 flex items-center justify-between">
          <div className="flex items-center gap-3 text-white">
            <ShieldCheck size={18} />
            <div>
              <h4 className="text-[12px] font-black uppercase leading-none">DISKOMINFO JAWA BARAT</h4>
              <p className="text-[9px] text-purple-200 uppercase tracking-widest mt-0.5">FR-042 · REKOMENDASI MINIMUM KEAMANAN APLIKASI</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-purple-200 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-5 bg-slate-50/70 dark:bg-slate-950/50 text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold mb-1">Nomor Dokumen</label>
              <input type="text" value={formData.no_dokumen} onChange={(e) => setFormData({ ...formData, no_dokumen: e.target.value })} placeholder={isEditMode ? "" : lookupData.suggested_no_dokumen} className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">No. Revisi</label>
                <input type="text" value={formData.no_revisi} onChange={(e) => setFormData({ ...formData, no_revisi: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Tanggal Terbit</label>
                <input type="date" value={formData.tanggal_terbit} onChange={(e) => setFormData({ ...formData, tanggal_terbit: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Pilih dari Master Aset Sistem Informasi</label>
              <select value={formData.aplikasi_id ?? ""} onChange={(e) => handleSelectApp(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <option value="">-- Input Manual atau Pilih Aplikasi --</option>
                {lookupData.applications.map((a) => <option key={a.id} value={a.id}>{a.nama_sistem}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Nama Aplikasi <span className="text-red-500">*</span></label>
              <input type="text" required value={formData.nama_aplikasi} onChange={(e) => setFormData({ ...formData, nama_aplikasi: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Nama Instansi (Master OPD)</label>
              <select value={lookupData.opds.some((o) => o.name === formData.nama_instansi) ? formData.nama_instansi : "__manual__"} onChange={(e) => setFormData({ ...formData, nama_instansi: e.target.value === "__manual__" ? "" : e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <option value="__manual__">-- Lainnya / Input Manual --</option>
                {lookupData.opds.map((o) => <option key={o.id} value={o.name}>{o.name}</option>)}
              </select>
              {!lookupData.opds.some((o) => o.name === formData.nama_instansi) && (
                <input type="text" value={formData.nama_instansi} onChange={(e) => setFormData({ ...formData, nama_instansi: e.target.value })} className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300" />
              )}
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">PIC (Master Pegawai)</label>
              <select value={lookupData.pegawais.some((p) => p.nama === formData.pic) ? formData.pic : "__manual__"} onChange={(e) => handlePic(e.target.value === "__manual__" ? "" : e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <option value="__manual__">-- Lainnya / Input Manual --</option>
                {lookupData.pegawais.map((p) => <option key={p.id} value={p.nama}>{p.nama}</option>)}
              </select>
              {!lookupData.pegawais.some((p) => p.nama === formData.pic) && (
                <input type="text" value={formData.pic} onChange={(e) => handlePic(e.target.value)} className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300" />
              )}
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Jabatan</label>
              <input type="text" value={formData.jabatan} onChange={(e) => setFormData({ ...formData, jabatan: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Tanggal Penilaian</label>
                <input type="date" value={formData.tanggal_penilaian} onChange={(e) => setFormData({ ...formData, tanggal_penilaian: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Status</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as Fr042FormData["status"] })} className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <option value="Draft">Draft</option><option value="Dalam Proses">Dalam Proses</option><option value="Menunggu">Menunggu</option><option value="Selesai">Selesai</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-wrap justify-between items-center gap-2">
              <div className="text-[11px] font-extrabold uppercase">CHECKLIST PENERAPAN ({summary.total} ITEM · {summary.rate}%)</div>
              <div className="flex gap-1.5">
                {OPTS.map((o) => (
                  <button key={o} type="button" onClick={() => setFormData((p) => ({ ...p, items: p.items.map((it) => ({ ...it, checklist_penerapan: o })) }))} className="px-2 py-1 rounded border text-[10px] font-bold">
                    Set Semua {o}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0f2540] text-white text-[10px] font-bold uppercase">
                    <th className="p-2.5 w-10 text-center">No</th>
                    <th className="p-2.5">Rekomendasi Minimum Keamanan</th>
                    <th className="p-2.5 w-52 text-center">Checklist Penerapan</th>
                    <th className="p-2.5 w-56">Evidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {formData.items.map((item, idx) => {
                    const prev = idx > 0 ? formData.items[idx - 1] : null;
                    const isNewCat = !prev || prev.kode_kategori !== item.kode_kategori;
                    return (
                      <Fragment key={item.urutan ?? idx}>
                        {isNewCat && (
                          <tr className="bg-violet-50/80 dark:bg-violet-950/40 font-extrabold text-[11px]">
                            <td className="p-2 text-center text-violet-700">{item.kode_kategori}</td>
                            <td colSpan={3} className="p-2 uppercase">{item.nama_kategori}</td>
                          </tr>
                        )}
                        <tr>
                          <td className="p-2 text-center text-slate-400">{item.no_item}</td>
                          <td className="p-2">{item.rekomendasi}</td>
                          <td className="p-2">
                            <div className="flex gap-1 justify-center flex-wrap">
                              {OPTS.map((opt) => (
                                <button key={opt} type="button" onClick={() => setItemStatus(idx, opt)} className={`px-2 py-1 rounded text-[10px] font-bold border ${item.checklist_penerapan === opt ? "bg-violet-600 text-white border-violet-600" : "border-slate-200"}`}>
                                  {item.checklist_penerapan === opt ? "☒" : "☐"} {opt}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="p-2">
                            <input type="text" value={item.evidence || ""} onChange={(e) => setItemEvidence(idx, e.target.value)} placeholder="Bukti / Evidence..." className="w-full px-2 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]" />
                          </td>
                        </tr>
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border text-xs font-bold">Batal</button>
          <button type="submit" disabled={isSubmitting} className="px-5 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold disabled:opacity-50">{isSubmitting ? "Menyimpan..." : "Simpan FR-042"}</button>
        </div>
      </form>
    </div>
  );
}
