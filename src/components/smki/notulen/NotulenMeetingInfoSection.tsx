"use client";

import React from "react";
import { NotulenFormState } from "./NotulenDocIdentitySection";

interface NotulenMeetingInfoSectionProps {
  form: NotulenFormState;
  setForm: React.Dispatch<React.SetStateAction<NotulenFormState>>;
  pegawaiList: any[];
}

export function NotulenMeetingInfoSection({
  form,
  setForm,
  pegawaiList,
}: NotulenMeetingInfoSectionProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
      <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
        Pelaksanaan Rapat
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div className="lg:col-span-2">
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            Judul Rapat <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.judul_rapat}
            onChange={(e) => setForm({ ...form, judul_rapat: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            Nomor Notulen <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.nomor_notulen}
            onChange={(e) => setForm({ ...form, nomor_notulen: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 font-mono text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            Tanggal Pelaksanaan <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            required
            value={form.tanggal}
            onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            Waktu Pelaksanaan <span className="text-rose-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="time"
              value={form.waktu_mulai}
              onChange={(e) => setForm({ ...form, waktu_mulai: e.target.value })}
              className="w-full px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100"
            />
            <span className="text-slate-400">–</span>
            <input
              type="time"
              value={form.waktu_selesai}
              onChange={(e) => setForm({ ...form, waktu_selesai: e.target.value })}
              className="w-full px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100"
            />
            <span className="text-xs font-semibold text-slate-500">WIB</span>
          </div>
        </div>

        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            Tempat / Media Rapat <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.tempat}
            onChange={(e) => setForm({ ...form, tempat: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            Notulis Rapat <span className="text-rose-500">*</span>
          </label>
          <div className="flex flex-col gap-1.5">
            <select
              onChange={(e) => {
                const val = e.target.value;
                const found = val ? pegawaiList.find((p: any) => p.nama === val) : null;
                val && setForm({ ...form, notulis: val, notulis_nip: found?.nip || form.notulis_nip });
              }}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <option value="">-- Pilih dari Master Pegawai --</option>
              {pegawaiList.map((p) => (
                <option key={p.id} value={p.nama}>
                  {p.nama} ({p.jabatan || "Pegawai"})
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={form.notulis}
              onChange={(e) => setForm({ ...form, notulis: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="NIP notulis (untuk spesimen TTE)"
              value={form.notulis_nip}
              onChange={(e) => setForm({ ...form, notulis_nip: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
            Koordinator SMKI <span className="text-rose-500">*</span>
          </label>
          <div className="flex flex-col gap-1.5">
            <select
              onChange={(e) => {
                const val = e.target.value;
                const found = val ? pegawaiList.find((p: any) => p.nama === val) : null;
                val && setForm({ ...form, koordinator_smki: val, koordinator_nip: found?.nip || form.koordinator_nip });
              }}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <option value="">-- Pilih dari Master Pegawai --</option>
              {pegawaiList.map((p) => (
                <option key={p.id} value={p.nama}>
                  {p.nama} ({p.jabatan || "Koordinator"})
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={form.koordinator_smki}
              onChange={(e) => setForm({ ...form, koordinator_smki: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="NIP koordinator (untuk spesimen TTE)"
              value={form.koordinator_nip}
              onChange={(e) => setForm({ ...form, koordinator_nip: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
