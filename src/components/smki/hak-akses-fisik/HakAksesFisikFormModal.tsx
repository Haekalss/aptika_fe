"use client";

import React from "react";
import { X, Loader2 } from "lucide-react";
import { HakAksesFisikItem, HakAksesFisikLookupData } from "@/services/api";
import { HakAksesFisikPemohonSection } from "./HakAksesFisikPemohonSection";
import { HakAksesFisikDetailSection } from "./HakAksesFisikDetailSection";
import { HakAksesFisikTteSection } from "./HakAksesFisikTteSection";
import { useHakAksesFisikForm } from "./useHakAksesFisikForm";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  item?: HakAksesFisikItem | null;
  lookups: HakAksesFisikLookupData | null;
}

const DEFAULT_RUANGAN_OPTIONS = [
  "Data Center",
  "Ruang NOC",
  "UPS",
  "Akses Genset Gedung",
  "Pintu Utama",
  "Ruang SOC",
  "Akses Genset DC",
];

export default function HakAksesFisikFormModal({
  open,
  onClose,
  onSuccess,
  item = null,
  lookups,
}: Props) {
  const form = useHakAksesFisikForm({ open, item, lookups, onSuccess, onClose });

  if (!open) return null;

  const ruanganOptions = lookups?.ruangan?.map((r) => r.nama_ruangan) || DEFAULT_RUANGAN_OPTIONS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {form.isEditing ? "Edit Data Pengajuan Hak Akses" : "Tambah Data Pengajuan Hak Akses FR-019"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Standar ISO 27001 Sistem Manajemen Keamanan Informasi (SMKI)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={form.handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs scrollbar-hide">
          <HakAksesFisikPemohonSection
            nomorDokumen={form.nomorDokumen}
            setNomorDokumen={form.setNomorDokumen}
            tanggalPengajuan={form.tanggalPengajuan}
            setTanggalPengajuan={form.setTanggalPengajuan}
            namaPemohon={form.namaPemohon}
            setNamaPemohon={form.setNamaPemohon}
            jabatan={form.jabatan}
            setJabatan={form.setJabatan}
            unitKerja={form.unitKerja}
            setUnitKerja={form.setUnitKerja}
            noHandphone={form.noHandphone}
            setNoHandphone={form.setNoHandphone}
            email={form.email}
            setEmail={form.setEmail}
            onFillCurrentUser={form.handleFillCurrentUser}
          />
          <hr className="border-slate-100 dark:border-slate-800" />
          <HakAksesFisikDetailSection
            jenisPermintaan={form.jenisPermintaan}
            setJenisPermintaan={form.setJenisPermintaan}
            sifatAkses={form.sifatAkses}
            setSifatAkses={form.setSifatAkses}
            waktuAkses={form.waktuAkses}
            setWaktuAkses={form.setWaktuAkses}
            waktuAksesLainnya={form.waktuAksesLainnya}
            setWaktuAksesLainnya={form.setWaktuAksesLainnya}
            berlakuSampai={form.berlakuSampai}
            setBerlakuSampai={form.setBerlakuSampai}
            ruanganOptions={ruanganOptions}
            ruanganAkses={form.ruanganAkses}
            toggleRuangan={form.toggleRuangan}
            keperluanAlasan={form.keperluanAlasan}
            toggleKeperluan={form.toggleKeperluan}
            keperluanLainnya={form.keperluanLainnya}
            setKeperluanLainnya={form.setKeperluanLainnya}
          />
          <hr className="border-slate-100 dark:border-slate-800" />
          <HakAksesFisikTteSection
            lookups={lookups}
            atasanPegawaiId={form.atasanPegawaiId}
            onSelectAtasan={(id) => form.selectPegawai(id, form.setAtasanPegawaiId, form.setAtasanNama, form.setAtasanNip)}
            atasanNama={form.atasanNama}
            setAtasanNama={form.setAtasanNama}
            atasanNip={form.atasanNip}
            setAtasanNip={form.setAtasanNip}
            pjPegawaiId={form.pjPegawaiId}
            onSelectPJ={(id) => form.selectPegawai(id, form.setPjPegawaiId, form.setPjNama, form.setPjNip)}
            pjNama={form.pjNama}
            setPjNama={form.setPjNama}
            pjNip={form.pjNip}
            setPjNip={form.setPjNip}
            agenPegawaiId={form.agenPegawaiId}
            onSelectAgen={(id) => form.selectPegawai(id, form.setAgenPegawaiId, form.setAgenNama, form.setAgenNip)}
            agenNama={form.agenNama}
            setAgenNama={form.setAgenNama}
            agenNip={form.agenNip}
            setAgenNip={form.setAgenNip}
          />
        </form>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            disabled={form.loading}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={form.handleSubmit}
            disabled={form.loading}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md shadow-emerald-700/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            {form.loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Menyimpan...
              </>
            ) : form.isEditing ? (
              "Simpan Perubahan"
            ) : (
              "Simpan Data"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
