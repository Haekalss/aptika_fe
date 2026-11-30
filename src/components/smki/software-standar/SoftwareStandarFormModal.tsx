"use client";

import React from "react";
import { Laptop, X, Loader2 } from "lucide-react";
import { SoftwareLookupData } from "@/components/smki/software-standar/useSoftwareStandar";
import { SoftwareStandarKelompokField } from "./SoftwareStandarKelompokField";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isEditMode: boolean;
  submitting: boolean;
  isNewKelompok: boolean;
  setIsNewKelompok: (v: boolean) => void;
  formNomorKelompok: number | "";
  setFormNomorKelompok: (v: number | "") => void;
  getNextNomorKelompok: () => number;
  lookups: SoftwareLookupData;
  availableKategoris: SoftwareLookupData["kategoris"];
  availableTipes: SoftwareLookupData["tipe_softwares"];
  formNama: string;
  setFormNama: (v: string) => void;
  formVersi: string;
  setFormVersi: (v: string) => void;
  formKategoriId: number | "";
  setFormKategoriId: (v: number | "") => void;
  formTipeId: number | "";
  setFormTipeId: (v: number | "") => void;
  isCustomTipe: boolean;
  setIsCustomTipe: (v: boolean) => void;
  formTipeBaru: string;
  setFormTipeBaru: (v: string) => void;
  formPenyediaId: number | "";
  setFormPenyediaId: (v: number | "") => void;
  isCustomVendor: boolean;
  setIsCustomVendor: (v: boolean) => void;
  formPenyediaBaru: string;
  setFormPenyediaBaru: (v: string) => void;
  formKeterangan: string;
  setFormKeterangan: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const inputCls =
  "w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800 dark:text-white";

export function SoftwareStandarFormModal({
  isOpen, onClose, isEditMode, submitting, isNewKelompok, setIsNewKelompok,
  formNomorKelompok, setFormNomorKelompok, getNextNomorKelompok, lookups,
  availableKategoris, availableTipes, formNama, setFormNama, formVersi, setFormVersi,
  formKategoriId, setFormKategoriId, formTipeId, setFormTipeId, isCustomTipe,
  setIsCustomTipe, formTipeBaru, setFormTipeBaru, formPenyediaId, setFormPenyediaId,
  isCustomVendor, setIsCustomVendor, formPenyediaBaru, setFormPenyediaBaru,
  formKeterangan, setFormKeterangan, onSubmit,
}: Props) {
  if (!isOpen) return null;

  const titleText = isEditMode
    ? "Ubah Data Software Standar"
    : isNewKelompok
      ? "Tambah Software Standar Baru"
      : `Tambah Versi ke Kelompok No. ${formNomorKelompok}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white">
              <Laptop size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold">{titleText}</h3>
              <p className="text-[11px] text-emerald-100">Formulir Inventarisasi SMKI — FR-017</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 overflow-y-auto flex flex-col gap-4">
          <SoftwareStandarKelompokField
            isNewKelompok={isNewKelompok}
            setIsNewKelompok={setIsNewKelompok}
            formNomorKelompok={formNomorKelompok}
            setFormNomorKelompok={setFormNomorKelompok}
            getNextNomorKelompok={getNextNomorKelompok}
            nomorTerpakai={lookups.nomor_terpakai}
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              Nama Software <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              placeholder="Contoh: Microsoft Windows, Google Chrome, Adobe Photoshop"
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                Versi Build / Rilis <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formVersi}
                onChange={(e) => setFormVersi(e.target.value)}
                placeholder="Contoh: 11 Pro, 2021, v128.0"
                className={inputCls}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Tipe Software <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => { setIsCustomTipe(!isCustomTipe); setFormTipeBaru(""); }}
                  className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {isCustomTipe ? "Pilih dari Daftar Tipe" : "+ Input Tipe Baru"}
                </button>
              </div>
              {isCustomTipe ? (
                <input
                  type="text"
                  value={formTipeBaru}
                  onChange={(e) => setFormTipeBaru(e.target.value)}
                  placeholder="Contoh: Design Tool, CAD, Utility..."
                  className={inputCls}
                />
              ) : (
                <select required value={formTipeId} onChange={(e) => setFormTipeId(Number(e.target.value))} className={inputCls}>
                  <option value="">Pilih Tipe Software</option>
                  {availableTipes.map((t) => (
                    <option key={t.id} value={t.id}>{t.nama_tipe_software}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              Kategori Software <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={formKategoriId}
              onChange={(e) => setFormKategoriId(e.target.value ? Number(e.target.value) : "")}
              className={inputCls}
            >
              <option value="">Pilih Kategori Software</option>
              {availableKategoris.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama_kategori} {k.keterangan ? `(${k.keterangan})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Penyedia Barang / Vendor
              </label>
              <button
                type="button"
                onClick={() => { setIsCustomVendor(!isCustomVendor); setFormPenyediaBaru(""); }}
                className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                {isCustomVendor ? "Pilih dari Daftar Vendor" : "+ Input Vendor Baru"}
              </button>
            </div>
            {isCustomVendor ? (
              <input
                type="text"
                value={formPenyediaBaru}
                onChange={(e) => setFormPenyediaBaru(e.target.value)}
                placeholder="Masukkan nama vendor baru (contoh: Canonical Ltd, JetBrains, dll)"
                className={inputCls}
              />
            ) : (
              <select
                value={formPenyediaId}
                onChange={(e) => setFormPenyediaId(e.target.value ? Number(e.target.value) : "")}
                className={inputCls}
              >
                <option value="">Pilih Vendor / Penyedia Barang</option>
                {lookups.penyedia_barangs.map((p) => (
                  <option key={p.id} value={p.id}>{p.nama_penyedia_barang}</option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              Keterangan Tambahan (Opsional)
            </label>
            <textarea
              rows={2}
              value={formKeterangan}
              onChange={(e) => setFormKeterangan(e.target.value)}
              placeholder="Catatan tujuan penggunaan, peruntukan instalasi, atau nomor lisensi..."
              className={`${inputCls} resize-none`}
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 transition-all"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              <span>{isEditMode ? "Simpan Perubahan" : "Simpan Data Software"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
