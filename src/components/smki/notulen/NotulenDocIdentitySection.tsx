"use client";

import React from "react";

export interface NotulenFormState {
  nomor_notulen: string;
  no_dokumen: string;
  no_revisi: string;
  tanggal_berlaku: string;
  judul_formulir: string;
  judul_rapat: string;
  tanggal: string;
  waktu_mulai: string;
  waktu_selesai: string;
  zona_waktu: string;
  tempat: string;
  notulis: string;
  notulis_nip: string;
  koordinator_smki: string;
  koordinator_nip: string;
  tujuan: string;
  tindak_lanjut: string;
}

interface NotulenDocIdentitySectionProps {
  form: NotulenFormState;
  setForm: React.Dispatch<React.SetStateAction<NotulenFormState>>;
  badgeText?: string;
}

export function NotulenDocIdentitySection({
  form,
  setForm,
  badgeText = "Dapat Disesuaikan",
}: NotulenDocIdentitySectionProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Identitas Dokumen
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sesuaikan kode formulir, nomor revisi, tanggal penetapan, dan judul dokumen SMKI.
          </p>
        </div>
        <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md">
          {badgeText}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            No. Dokumen <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.no_dokumen}
            onChange={(e) => setForm({ ...form, no_dokumen: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 font-mono text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            No. Revisi <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.no_revisi}
            onChange={(e) => setForm({ ...form, no_revisi: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 font-mono text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            Tanggal Berlaku <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            required
            value={form.tanggal_berlaku}
            onChange={(e) => setForm({ ...form, tanggal_berlaku: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            Judul Formulir <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.judul_formulir}
            onChange={(e) => setForm({ ...form, judul_formulir: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>
      </div>
    </div>
  );
}
