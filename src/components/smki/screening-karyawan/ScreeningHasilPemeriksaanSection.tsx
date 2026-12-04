"use client";

import React from "react";
import { Info } from "lucide-react";
import ScreeningChecklistTable, { ChecklistRow } from "./ScreeningChecklistTable";
import ScreeningVerifikatorFields from "./ScreeningVerifikatorFields";

interface Props {
  itemNames: { id_item: number; nama_item: string }[];
  itemsChecklist: ChecklistRow[];
  onStatusChange: (id_item: number, status: "Ada" | "Tidak") => void;
  onKeteranganChange: (id_item: number, keterangan: string) => void;
  kesimpulan: string;
  onKesimpulanChange: (val: string) => void;
  catatan: string;
  onCatatanChange: (val: string) => void;
  namaVerifikator: string;
  onNamaVerifikatorChange: (val: string) => void;
  nipVerifikator: string;
  onNipVerifikatorChange: (val: string) => void;
  ditandatanganiDi: string;
  onDitandatanganiDiChange: (val: string) => void;
  tanggalTtd: string;
  onTanggalTtdChange: (val: string) => void;
}

export default function ScreeningHasilPemeriksaanSection({
  itemNames,
  itemsChecklist,
  onStatusChange,
  onKeteranganChange,
  kesimpulan,
  onKesimpulanChange,
  catatan,
  onCatatanChange,
  namaVerifikator,
  onNamaVerifikatorChange,
  nipVerifikator,
  onNipVerifikatorChange,
  ditandatanganiDi,
  onDitandatanganiDiChange,
  tanggalTtd,
  onTanggalTtdChange,
}: Props) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="w-7 h-7 rounded-full bg-[#064e3b] text-white flex items-center justify-center font-bold text-xs">2</div>
        <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Hasil Pemeriksaan</h2>
      </div>

      <ScreeningChecklistTable
        itemNames={itemNames}
        itemsChecklist={itemsChecklist}
        onStatusChange={onStatusChange}
        onKeteranganChange={onKeteranganChange}
      />

      <div className="pt-2">
        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
          Kesimpulan <span className="text-rose-500">*</span>
        </label>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {["Perlu melengkapi administrasi", "Administrasi Lengkap"].map((opt) => (
            <label key={opt} className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="kesimpulan"
                value={opt}
                checked={kesimpulan === opt}
                onChange={(e) => onKesimpulanChange(e.target.value)}
                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
              />
              <span className={`text-xs ${opt === "Administrasi Lengkap" ? "font-bold text-slate-800 dark:text-white" : "font-medium text-slate-700 dark:text-slate-300"}`}>
                {opt}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
          Catatan <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={3}
          required
          placeholder="Masukkan catatan evaluasi atau instruksi tambahan..."
          value={catatan}
          onChange={(e) => onCatatanChange(e.target.value)}
          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 flex flex-col gap-3">
        <div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Petugas Verifikator (Tanda Tangan Berita Acara)</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Nama dan NIP dipakai untuk spesimen TTE pada dokumen cetak.</p>
        </div>
        <ScreeningVerifikatorFields
          namaVerifikator={namaVerifikator}
          onNamaChange={onNamaVerifikatorChange}
          nipVerifikator={nipVerifikator}
          onNipChange={onNipVerifikatorChange}
          ditandatanganiDi={ditandatanganiDi}
          onDitandatanganiDiChange={onDitandatanganiDiChange}
          tanggalTtd={tanggalTtd}
          onTanggalTtdChange={onTanggalTtdChange}
        />
      </div>

      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex items-start gap-3 text-slate-600 dark:text-slate-400">
        <Info size={18} className="text-emerald-600 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-0.5">Panduan Input</h4>
          <p className="text-[11px] leading-relaxed">
            Lengkapi semua informasi bertanda bintang (*). Untuk item pemeriksaan, pastikan Anda telah memverifikasi dokumen fisik asli sebelum memberikan status.
          </p>
        </div>
      </div>
    </div>
  );
}
