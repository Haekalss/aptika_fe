"use client";

import React from "react";
import { KeyRound, Plus, Trash2, X } from "lucide-react";
import { DaftarKriptografiItem, DaftarKriptografiLookupPayload } from "@/services/api";
import { DaftarKriptografiFormData } from "./daftarKriptografiUtils";

interface Props {
  isOpen: boolean;
  isEditMode: boolean;
  isSubmitting: boolean;
  lookupData: DaftarKriptografiLookupPayload;
  formData: DaftarKriptografiFormData;
  setFormData: React.Dispatch<React.SetStateAction<DaftarKriptografiFormData>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function DaftarKriptografiFormModal({
  isOpen,
  isEditMode,
  isSubmitting,
  lookupData,
  formData,
  setFormData,
  onClose,
  onSubmit,
}: Props) {
  if (!isOpen) return null;

  const updateItem = (idx: number, field: keyof DaftarKriptografiItem, value: string) => {
    setFormData((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, items: next };
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          urutan: prev.items.length + 1,
          enkripsi: "",
          tempat_diterapkan: "",
          algoritma_enkripsi: "Simetris",
          key_management: "",
          pemegang_kunci: "",
          penerbit: "",
        },
      ],
    }));
  };

  const removeItem = (idx: number) => {
    if (formData.items.length <= 1) return;
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <form
        onSubmit={onSubmit}
        className="relative w-full max-w-6xl my-6 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[94vh] flex flex-col"
      >
        <div className="px-6 py-3.5 bg-gradient-to-r from-violet-950 via-purple-900 to-indigo-900 border-b border-purple-700/50 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <KeyRound size={18} />
            </div>
            <div>
              <h4 className="text-[12px] font-black tracking-tight text-white uppercase leading-none">
                DISKOMINFO JAWA BARAT
              </h4>
              <p className="text-[9px] font-semibold text-purple-200 uppercase tracking-widest mt-0.5">
                SMKI · DAFTAR KRIPTOGRAFI
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-[10px] font-bold text-purple-100 uppercase">
              {isEditMode ? `EDIT: ${formData.no_dokumen}` : "DOKUMEN BARU"}
            </span>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-purple-200 hover:text-white hover:bg-white/10">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-5 bg-slate-50/70 dark:bg-slate-950/50 text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">No. Dokumen</label>
              <input
                type="text"
                value={formData.no_dokumen}
                onChange={(e) => setFormData({ ...formData, no_dokumen: e.target.value })}
                placeholder={lookupData.suggested_no_dokumen}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Kategori Dokumen</label>
              <input
                type="text"
                value={formData.kategori_dokumen}
                onChange={(e) => setFormData({ ...formData, kategori_dokumen: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Versi</label>
              <input
                type="text"
                value={formData.versi}
                onChange={(e) => setFormData({ ...formData, versi: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as DaftarKriptografiFormData["status"] })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="Aktif">Aktif</option>
                <option value="Draft">Draft</option>
                <option value="Arsip">Arsip</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Tanggal Berlaku Efektif</label>
              <input
                type="date"
                value={formData.tanggal_berlaku_efektif}
                onChange={(e) => setFormData({ ...formData, tanggal_berlaku_efektif: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Terakhir Update</label>
              <input
                type="date"
                value={formData.terakhir_update}
                onChange={(e) => setFormData({ ...formData, terakhir_update: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Disusun oleh (Master Pegawai)</label>
              <select
                value={lookupData.pegawais.some((p) => p.nama === formData.disusun_oleh) ? formData.disusun_oleh : "__manual__"}
                onChange={(e) => setFormData({ ...formData, disusun_oleh: e.target.value === "__manual__" ? "" : e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="__manual__">-- Lainnya / Input Manual --</option>
                {lookupData.pegawais.map((p) => (
                  <option key={p.id} value={p.nama}>{p.nama}</option>
                ))}
              </select>
              {!lookupData.pegawais.some((p) => p.nama === formData.disusun_oleh) && (
                <input
                  type="text"
                  value={formData.disusun_oleh}
                  onChange={(e) => setFormData({ ...formData, disusun_oleh: e.target.value })}
                  placeholder="Tim SMKI"
                  className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600"
                />
              )}
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Diperiksa oleh (Master Pegawai)</label>
              <select
                value={lookupData.pegawais.some((p) => p.nama === formData.diperiksa_oleh) ? formData.diperiksa_oleh : "__manual__"}
                onChange={(e) => setFormData({ ...formData, diperiksa_oleh: e.target.value === "__manual__" ? "" : e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="__manual__">-- Lainnya / Input Manual --</option>
                {lookupData.pegawais.map((p) => (
                  <option key={p.id} value={p.nama}>{p.nama}</option>
                ))}
              </select>
              {!lookupData.pegawais.some((p) => p.nama === formData.diperiksa_oleh) && (
                <input
                  type="text"
                  value={formData.diperiksa_oleh}
                  onChange={(e) => setFormData({ ...formData, diperiksa_oleh: e.target.value })}
                  placeholder="Sekretaris SMKI"
                  className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600"
                />
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-800 dark:text-white">
                RINCIAN ITEM KRIPTOGRAFI ({formData.items.length} BARIS)
              </span>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold text-[11px]"
              >
                <Plus size={13} />
                <span>Tambah Baris</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0f2540] text-white text-[10px] font-bold uppercase">
                    <th className="p-2.5 w-10 text-center">No</th>
                    <th className="p-2.5">Enkripsi *</th>
                    <th className="p-2.5">Tempat Diterapkan *</th>
                    <th className="p-2.5">Algoritma Enkripsi</th>
                    <th className="p-2.5">Key Management</th>
                    <th className="p-2.5">Pemegang Kunci Enkripsi</th>
                    <th className="p-2.5">Penerbit</th>
                    <th className="p-2.5 w-12 text-center">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {formData.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="p-2 text-center font-bold text-slate-400">{idx + 1}</td>
                      <td className="p-2">
                        <input
                          type="text"
                          required
                          value={item.enkripsi}
                          onChange={(e) => updateItem(idx, "enkripsi", e.target.value)}
                          placeholder="SHA-256"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          required
                          value={item.tempat_diterapkan}
                          onChange={(e) => updateItem(idx, "tempat_diterapkan", e.target.value)}
                          placeholder="Pada semua domain *.jabarprov.go.id"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={item.algoritma_enkripsi || "Simetris"}
                          onChange={(e) => updateItem(idx, "algoritma_enkripsi", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        >
                          {lookupData.algoritma_options.map((alg) => (
                            <option key={alg} value={alg}>{alg}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={item.key_management || ""}
                          onChange={(e) => updateItem(idx, "key_management", e.target.value)}
                          placeholder="Config File"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={lookupData.pegawais.some((p) => p.nama === item.pemegang_kunci) ? (item.pemegang_kunci || "") : "__manual__"}
                          onChange={(e) => updateItem(idx, "pemegang_kunci", e.target.value === "__manual__" ? "" : e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        >
                          <option value="__manual__">-- Lainnya / Manual --</option>
                          {lookupData.pegawais.map((p) => (
                            <option key={p.id} value={p.nama}>{p.nama}</option>
                          ))}
                        </select>
                        {!lookupData.pegawais.some((p) => p.nama === item.pemegang_kunci) && (
                          <input
                            type="text"
                            value={item.pemegang_kunci || ""}
                            onChange={(e) => updateItem(idx, "pemegang_kunci", e.target.value)}
                            placeholder="Sandiman"
                            className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600"
                          />
                        )}
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={item.penerbit || ""}
                          onChange={(e) => updateItem(idx, "penerbit", e.target.value)}
                          placeholder="DigiCert"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          disabled={formData.items.length <= 1}
                          onClick={() => removeItem(idx)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-30"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end gap-3 flex-shrink-0">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs">
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-md disabled:opacity-50"
          >
            {isSubmitting ? "Menyimpan..." : isEditMode ? "Simpan Perubahan" : "Simpan Daftar Kriptografi"}
          </button>
        </div>
      </form>
    </div>
  );
}
