"use client";

import React from "react";

interface Props {
  jenisPermintaan: string;
  setJenisPermintaan: (v: string) => void;
  sifatAkses: string;
  setSifatAkses: (v: string) => void;
  waktuAkses: string;
  setWaktuAkses: (v: string) => void;
  waktuAksesLainnya: string;
  setWaktuAksesLainnya: (v: string) => void;
  berlakuSampai: string;
  setBerlakuSampai: (v: string) => void;
  ruanganOptions: string[];
  ruanganAkses: string[];
  toggleRuangan: (ruang: string) => void;
  keperluanAlasan: string[];
  toggleKeperluan: (alasan: string) => void;
  keperluanLainnya: string;
  setKeperluanLainnya: (v: string) => void;
}

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none";

const checkboxCls = (checked: boolean) =>
  `flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer select-none transition-all ${
    checked
      ? "bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200 font-bold"
      : "bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800/50 dark:border-slate-700 dark:text-slate-300 font-medium hover:bg-slate-100"
  }`;

export function HakAksesFisikDetailSection({
  jenisPermintaan,
  setJenisPermintaan,
  sifatAkses,
  setSifatAkses,
  waktuAkses,
  setWaktuAkses,
  waktuAksesLainnya,
  setWaktuAksesLainnya,
  berlakuSampai,
  setBerlakuSampai,
  ruanganOptions,
  ruanganAkses,
  toggleRuangan,
  keperluanAlasan,
  toggleKeperluan,
  keperluanLainnya,
  setKeperluanLainnya,
}: Props) {
  return (
    <div className="space-y-4">
      <h4 className="font-extrabold text-emerald-800 dark:text-emerald-400 text-sm">
        Detail Hak Akses Sesuai Formulir FR-019
      </h4>

      <div>
        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
          Jenis Permintaan
        </label>
        <div className="flex items-center gap-6">
          {["Pendaftaran", "Penutupan"].map((opt) => (
            <label key={opt} className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-800 dark:text-slate-200">
              <input
                type="radio"
                name="jenis_permintaan"
                checked={jenisPermintaan === opt}
                onChange={() => setJenisPermintaan(opt)}
                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
              />
              {opt}
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
            Sifat Akses
          </label>
          <select value={sifatAkses} onChange={(e) => setSifatAkses(e.target.value)} className={inputCls}>
            <option value="Permanen">Permanen</option>
            <option value="Sementara">Sementara</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
            Waktu Akses
          </label>
          <select value={waktuAkses} onChange={(e) => setWaktuAkses(e.target.value)} className={inputCls}>
            <option value="7 x 24 jam">7 x 24 jam</option>
            <option value="08.00 – 17.00">08.00 – 17.00 (Jam Kerja)</option>
            <option value="Lainnya">Lainnya...</option>
          </select>
        </div>
      </div>

      {sifatAkses === "Sementara" && (
        <div className="bg-amber-50 dark:bg-amber-950/30 p-3.5 rounded-xl border border-amber-200 dark:border-amber-800">
          <label className="block font-bold text-amber-900 dark:text-amber-200 mb-1">
            Akses ini berlaku sampai tanggal:
          </label>
          <input
            type="date"
            value={berlakuSampai}
            onChange={(e) => setBerlakuSampai(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>
      )}

      {waktuAkses === "Lainnya" && (
        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
            Keterangan Waktu Akses Khusus:
          </label>
          <input
            type="text"
            value={waktuAksesLainnya}
            onChange={(e) => setWaktuAksesLainnya(e.target.value)}
            placeholder="Contoh: Khusus hari Sabtu dan Minggu (Maintenance)"
            className={inputCls}
          />
        </div>
      )}

      <div>
        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
          Jenis Akses / Ruangan (Pilihan Checkbox)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
          {ruanganOptions.map((ruang) => {
            const checked = ruanganAkses.includes(ruang);
            return (
              <label key={ruang} onClick={() => toggleRuangan(ruang)} className={checkboxCls(checked)}>
                <input type="checkbox" checked={checked} onChange={() => {}} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
                <span className="truncate">{ruang}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
          Keperluan dan Alasan (Pilihan Checkbox)
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {["Instansi", "Monitoring", "Perawatan"].map((alasan) => {
            const checked = keperluanAlasan.includes(alasan);
            return (
              <label key={alasan} onClick={() => toggleKeperluan(alasan)} className={checkboxCls(checked)}>
                <input type="checkbox" checked={checked} onChange={() => {}} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
                <span>{alasan}</span>
              </label>
            );
          })}
        </div>

        <div className="mt-2.5">
          <label onClick={() => toggleKeperluan("Lainnya")} className={checkboxCls(keperluanAlasan.includes("Lainnya"))}>
            <input type="checkbox" checked={keperluanAlasan.includes("Lainnya")} onChange={() => {}} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            <span>Lainnya : Pindah Tugas / Mutasi OPD lain</span>
          </label>
          {keperluanAlasan.includes("Lainnya") && (
            <input
              type="text"
              value={keperluanLainnya}
              onChange={(e) => setKeperluanLainnya(e.target.value)}
              placeholder="Tuliskan keterangan detail keperluan lainnya..."
              className="mt-2 w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}
