"use client";

import React from "react";
import { Hash } from "lucide-react";

interface Props {
  isNewKelompok: boolean;
  setIsNewKelompok: (v: boolean) => void;
  formNomorKelompok: number | "";
  setFormNomorKelompok: (v: number | "") => void;
  getNextNomorKelompok: () => number;
  nomorTerpakai?: number[];
}

export function SoftwareStandarKelompokField({
  isNewKelompok,
  setIsNewKelompok,
  formNomorKelompok,
  setFormNomorKelompok,
  getNextNomorKelompok,
  nomorTerpakai = [],
}: Props) {
  return (
    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-1.5">
        <Hash size={13} className="text-emerald-600" />
        Nomor Kelompok (No. di Dokumen FR-017)
      </label>

      <div className="flex gap-2 mb-3">
        <button
          type="button"
          onClick={() => {
            setIsNewKelompok(true);
            setFormNomorKelompok(getNextNomorKelompok());
          }}
          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            isNewKelompok
              ? "bg-emerald-600 text-white border-emerald-600"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400"
          }`}
        >
          Nomor Baru
        </button>
        <button
          type="button"
          onClick={() => {
            setIsNewKelompok(false);
            setFormNomorKelompok(nomorTerpakai[0] ?? 1);
          }}
          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            !isNewKelompok
              ? "bg-emerald-600 text-white border-emerald-600"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400"
          }`}
        >
          Kelompok yang Ada
        </button>
      </div>

      {isNewKelompok ? (
        <input
          type="number"
          min={1}
          value={formNomorKelompok}
          onChange={(e) => setFormNomorKelompok(e.target.value ? Number(e.target.value) : "")}
          placeholder="Masukkan nomor kelompok (misal: 1, 2, 3...)"
          className="w-full px-3.5 py-2 text-xs bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800 dark:text-white"
        />
      ) : (
        <select
          value={formNomorKelompok}
          onChange={(e) => setFormNomorKelompok(e.target.value ? Number(e.target.value) : "")}
          className="w-full px-3.5 py-2 text-xs bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800 dark:text-white"
        >
          <option value="">-- Pilih Kelompok Existing --</option>
          {nomorTerpakai.map((n) => (
            <option key={n} value={n}>
              Kelompok No. {n}
            </option>
          ))}
        </select>
      )}
      <p className="text-[10px] text-slate-400 mt-1.5">
        Satu nomor kelompok dapat memiliki beberapa baris software dengan versi yang berbeda (seperti format FR-017 asli).
      </p>
    </div>
  );
}
