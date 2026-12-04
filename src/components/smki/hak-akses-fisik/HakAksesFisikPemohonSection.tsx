"use client";

import React from "react";
import { Hash, Calendar, UserCheck } from "lucide-react";

interface Props {
  nomorDokumen: string;
  setNomorDokumen: (v: string) => void;
  tanggalPengajuan: string;
  setTanggalPengajuan: (v: string) => void;
  namaPemohon: string;
  setNamaPemohon: (v: string) => void;
  jabatan: string;
  setJabatan: (v: string) => void;
  unitKerja: string;
  setUnitKerja: (v: string) => void;
  noHandphone: string;
  setNoHandphone: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  onFillCurrentUser: () => void;
}

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none";

export function HakAksesFisikPemohonSection({
  nomorDokumen,
  setNomorDokumen,
  tanggalPengajuan,
  setTanggalPengajuan,
  namaPemohon,
  setNamaPemohon,
  jabatan,
  setJabatan,
  unitKerja,
  setUnitKerja,
  noHandphone,
  setNoHandphone,
  email,
  setEmail,
  onFillCurrentUser,
}: Props) {
  return (
    <>
      {/* Section 0: Nomor Surat & Tanggal Pengajuan */}
      <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-3">
        <h4 className="font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
          <Hash size={14} className="text-emerald-600" />
          Kontrol Nomor & Tanggal Surat
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nomor Dokumen / Surat
            </label>
            <input
              type="text"
              value={nomorDokumen}
              onChange={(e) => setNomorDokumen(e.target.value)}
              placeholder="Contoh: FR-019/KOM/2026/0001"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Tanggal Pengajuan / Surat
            </label>
            <div className="relative">
              <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="date"
                required
                value={tanggalPengajuan}
                onChange={(e) => setTanggalPengajuan(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Data Utama Pemohon */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-extrabold text-emerald-800 dark:text-emerald-400 text-sm">
              Data Utama Pemohon
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Dapat diisi langsung oleh pemohon, staf internal, maupun vendor/pihak luar
            </p>
          </div>
          <button
            type="button"
            onClick={onFillCurrentUser}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-lg border border-emerald-200 dark:border-emerald-800 transition-colors"
            title="Isi otomatis dengan profil user yang sedang login"
          >
            <UserCheck size={13} />
            Gunakan Data Akun Saya
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nama Pemohon <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={namaPemohon}
              onChange={(e) => setNamaPemohon(e.target.value)}
              placeholder="Contoh: Budi Santoso / Teknisi PT ABC"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Jabatan
            </label>
            <input
              type="text"
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value)}
              placeholder="Contoh: IT / Developer"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Unit Kerja / Penyedia
            </label>
            <input
              type="text"
              value={unitKerja}
              onChange={(e) => setUnitKerja(e.target.value)}
              placeholder="Contoh: Bidang Aplikasi Informatika"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              No. HP
            </label>
            <input
              type="text"
              value={noHandphone}
              onChange={(e) => setNoHandphone(e.target.value)}
              placeholder="Contoh: 081234567890"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Contoh: nama@diskominfo.jabarprov.go.id"
              className={inputCls}
            />
          </div>
        </div>
      </div>
    </>
  );
}
