"use client";

import React from "react";
import { ScreeningKaryawanLookupData } from "@/services/api";

interface Props {
  lookup: ScreeningKaryawanLookupData;
  tahun: number;
  onTahunChange: (val: number) => void;
  namaKaryawan: string;
  onNamaKaryawanChange: (val: string) => void;
  idJabatan: string;
  onIdJabatanChange: (val: string) => void;
  idBidang: string;
  onIdBidangChange: (val: string) => void;
  tanggalScreening: string;
  onTanggalScreeningChange: (val: string) => void;
}

export default function ScreeningDataKaryawanSection({
  lookup,
  tahun,
  onTahunChange,
  namaKaryawan,
  onNamaKaryawanChange,
  idJabatan,
  onIdJabatanChange,
  idBidang,
  onIdBidangChange,
  tanggalScreening,
  onTanggalScreeningChange,
}: Props) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="w-7 h-7 rounded-full bg-[#064e3b] text-white flex items-center justify-center font-bold text-xs">1</div>
        <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Data Karyawan</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Periode Tahun <span className="text-rose-500">*</span>
          </label>
          <select
            value={tahun}
            onChange={(e) => onTahunChange(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            {lookup.tahun_options.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Nama Karyawan <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="Masukkan nama lengkap karyawan..."
            value={namaKaryawan}
            onChange={(e) => onNamaKaryawanChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Jabatan <span className="text-rose-500">*</span>
          </label>
          <select
            required
            value={idJabatan}
            onChange={(e) => onIdJabatanChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            <option value="">Pilih Jabatan</option>
            {lookup.jabatan.map((j) => (
              <option key={j.id_jabatan} value={j.id_jabatan}>{j.nama_jabatan}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Bidang Penempatan <span className="text-rose-500">*</span>
          </label>
          <select
            required
            value={idBidang}
            onChange={(e) => onIdBidangChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            <option value="">Pilih Bidang</option>
            {lookup.bidang.map((b) => (
              <option key={b.id_bidang} value={b.id_bidang}>{b.nama_bidang}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Tanggal Screening <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            required
            value={tanggalScreening}
            onChange={(e) => onTanggalScreeningChange(e.target.value)}
            className="w-full md:w-1/2 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>
      </div>
    </div>
  );
}
