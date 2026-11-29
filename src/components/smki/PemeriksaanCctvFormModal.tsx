"use client";

import React, { useState, useEffect } from "react";
import { X, Video, Plus, Loader2, CalendarDays, Copy, HardDrive, User } from "lucide-react";
import toast from "react-hot-toast";
import {
  PemeriksaanCctv, CctvItem, PemeriksaanFormPayload,
  LINGKUP_OPTIONS, KESESUAIAN_OPTIONS,
  Lingkup, KesesuaianWaktu, fetchPemeriksaanTerakhir,
} from "@/services/smki/pemeriksaanCctvService";
import {
  CctvItemCard,
  buildCctvPayload,
  emptyItem,
  inputCls,
  labelCls,
  normalizeInitialCctvState,
  today,
  validateCctvForm,
} from "./PemeriksaanCctvItemCard";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: PemeriksaanFormPayload) => Promise<void>;
  initialData?: PemeriksaanCctv | null;
}

const keepOrFallback = (current: string, fallback?: string | null) =>
  current.trim() ? current : fallback || "";

export default function PemeriksaanCctvFormModal({ isOpen, onClose, onSave, initialData }: Props) {
  const [lingkup, setLingkup] = useState<Lingkup>("Data Center");
  const [perangkat, setPerangkat] = useState("");
  const [tanggal, setTanggal] = useState(today());
  const [kesesuaian, setKesesuaian] = useState<KesesuaianWaktu>("Sesuai");
  const [pemeriksa, setPemeriksa] = useState("");
  const [nipPemeriksa, setNipPemeriksa] = useState("");
  const [ditandatanganiDi, setDitandatanganiDi] = useState("Bandung");
  const [tanggalTtd, setTanggalTtd] = useState("");
  const [items, setItems] = useState<CctvItem[]>([emptyItem()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const v = normalizeInitialCctvState(initialData);
    setLingkup(v.lingkup);
    setPerangkat(v.perangkat);
    setTanggal(v.tanggal);
    setKesesuaian(v.kesesuaian);
    setPemeriksa(v.pemeriksa);
    setNipPemeriksa(v.nipPemeriksa);
    setDitandatanganiDi(v.ditandatanganiDi);
    setTanggalTtd(v.tanggalTtd);
    setItems(v.items);
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const updateItem = (idx: number, field: keyof CctvItem, value: string) =>
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  const addItem = () => setItems((prev) => [...prev, emptyItem()]);
  const removeItem = (idx: number) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const handleCopyLast = async () => {
    setCopying(true);
    try {
      const res = await fetchPemeriksaanTerakhir(lingkup);
      const last = res.data;
      if (!last || last.items.length === 0) {
        toast("Belum ada pemeriksaan sebelumnya untuk disalin.", { icon: "ℹ️" });
        return;
      }
      setItems(last.items.map((i) => ({ ...emptyItem(), kode_cctv: i.kode_cctv, nama_cctv: i.nama_cctv, lokasi: i.lokasi, petugas: i.petugas || "" })));
      setPerangkat((prev) => keepOrFallback(prev, last.perangkat_perekaman));
      setPemeriksa((prev) => keepOrFallback(prev, last.nama_pemeriksa));
      setNipPemeriksa((prev) => keepOrFallback(prev, last.nip_pemeriksa));
      if (last.ditandatangani_di) setDitandatanganiDi(last.ditandatangani_di);
      if (last.tanggal_ttd) setTanggalTtd((prev) => keepOrFallback(prev, String(last.tanggal_ttd).slice(0, 10)));
      toast.success(`${last.items.length} CCTV disalin dari pemeriksaan ${last.tanggal_pemeriksaan}.`);
    } catch {
      toast.error("Gagal menyalin data pemeriksaan sebelumnya");
    } finally {
      setCopying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrs = validateCctvForm(perangkat, tanggal, items);
    setErrors(nextErrs);
    if (Object.keys(nextErrs).length > 0) return;

    setLoading(true);
    try {
      await onSave(buildCctvPayload({
        lingkup, perangkat, tanggal, kesesuaian, pemeriksa, nipPemeriksa, ditandatanganiDi, tanggalTtd, items,
      }));
      onClose();
    } catch {
      // pesan error ditampilkan oleh pemanggil (page)
    } finally {
      setLoading(false);
    }
  };

  const isEdit = Boolean(initialData);
  const handleSafeClose = () => {
    if (!loading) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={handleSafeClose} />
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#0d1d36] rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 z-10 max-h-[92vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] rounded-t-2xl px-6 py-5 flex items-start justify-between">
          <div className="flex items-center gap-3 text-white">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center"><Video size={18} /></div>
            <div>
              <h3 className="text-base font-bold">{isEdit ? "Edit Pemeriksaan CCTV" : "Tambah Pemeriksaan CCTV"}</h3>
              <p className="text-xs text-emerald-100 mt-0.5">Checklist monitoring dan pemeliharaan CCTV (FR-037).</p>
            </div>
          </div>
          <button type="button" onClick={handleSafeClose} className="text-white/80 hover:text-white p-1"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Lingkup <span className="text-red-500">*</span></label>
              <select value={lingkup} onChange={(e) => setLingkup(e.target.value as Lingkup)} className={inputCls()}>
                {LINGKUP_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Perangkat Perekaman (DVR / NVR) <span className="text-red-500">*</span></label>
              <div className="relative">
                <HardDrive size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={perangkat} onChange={(e) => setPerangkat(e.target.value)} placeholder="Contoh: NVR Hikvision DS-7732NI" className={`${inputCls(Boolean(errors.perangkat))} pl-9`} />
              </div>
              {errors.perangkat && <p className="text-[11px] text-red-500 mt-1">{errors.perangkat}</p>}
            </div>
            <div>
              <label className={labelCls}>Tanggal Pemeriksaan <span className="text-red-500">*</span></label>
              <div className="relative">
                <CalendarDays size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} className={`${inputCls(Boolean(errors.tanggal))} pl-9`} />
              </div>
              {errors.tanggal && <p className="text-[11px] text-red-500 mt-1">{errors.tanggal}</p>}
            </div>
            <div>
              <label className={labelCls}>Kesesuaian Waktu <span className="text-red-500">*</span></label>
              <select value={kesesuaian} onChange={(e) => setKesesuaian(e.target.value as KesesuaianWaktu)} className={inputCls()}>
                {KESESUAIAN_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Nama Pemeriksa (tanda tangan)</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={pemeriksa} onChange={(e) => setPemeriksa(e.target.value)} placeholder="Nama pemeriksa CCTV" className={`${inputCls()} pl-9`} />
              </div>
            </div>
            <div>
              <label className={labelCls}>NIP Pemeriksa (untuk spesimen TTE)</label>
              <input value={nipPemeriksa} onChange={(e) => setNipPemeriksa(e.target.value)} placeholder="NIP pemeriksa" className={inputCls()} />
            </div>
            <div>
              <label className={labelCls}>Ditandatangani di</label>
              <input value={ditandatanganiDi} onChange={(e) => setDitandatanganiDi(e.target.value)} placeholder="Bandung" className={inputCls()} />
            </div>
            <div>
              <label className={labelCls}>Tanggal Tanda Tangan</label>
              <input type="date" value={tanggalTtd} onChange={(e) => setTanggalTtd(e.target.value)} className={inputCls()} />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Rincian CCTV <span className="text-xs font-medium text-slate-400">({items.length})</span></h4>
              {!isEdit && (
                <button type="button" onClick={handleCopyLast} disabled={copying} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 text-emerald-700 text-xs font-bold hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40 disabled:opacity-60">
                  {copying ? <Loader2 size={13} className="animate-spin" /> : <Copy size={13} />} Salin dari pemeriksaan sebelumnya
                </button>
              )}
            </div>

            <div className="flex flex-col gap-4">
              {items.map((it, idx) => (
                <CctvItemCard
                  key={idx}
                  it={it}
                  idx={idx}
                  canRemove={items.length > 1}
                  errors={errors}
                  onUpdate={updateItem}
                  onRemove={removeItem}
                />
              ))}

              <button type="button" onClick={addItem} className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm font-bold hover:border-emerald-400 hover:text-emerald-600 transition-colors">
                <Plus size={16} /> Tambah CCTV
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" disabled={loading} onClick={onClose} className="px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50">Batal</button>
            <button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm disabled:opacity-60">
              {loading && <Loader2 size={14} className="animate-spin" />}
              {isEdit ? "Simpan Perubahan" : "Simpan Data Pemeriksaan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
