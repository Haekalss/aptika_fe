"use client";

import React from "react";
import { UserCheck } from "lucide-react";
import { KerentananWebLookupPayload } from "@/services/api";
import { KerentananWebFormData } from "./kerentananWebUtils";

interface Props {
  lookupData: KerentananWebLookupPayload;
  formData: KerentananWebFormData;
  setFormData: React.Dispatch<React.SetStateAction<KerentananWebFormData>>;
}

export function KerentananWebFormSignerSection({
  lookupData,
  formData,
  setFormData,
}: Props) {
  const handleSelectPegawai = (val: string) => {
    const found = lookupData.pegawais.find((p) => p.nama.toLowerCase() === val.trim().toLowerCase());
    setFormData((prev) => ({
      ...prev,
      nama_penilai: val,
      nip_penilai: found?.nip || prev.nip_penilai,
      jabatan_penilai: found?.jabatan || prev.jabatan_penilai,
    }));
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
        <h4 className="text-[11px] font-extrabold tracking-wider text-[#0f2540] dark:text-violet-400 uppercase flex items-center gap-2">
          <UserCheck size={13} />
          PENGESAHAN PENILAI / AUDITOR (SPESIMEN TTE)
        </h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Kota &amp; Tanggal Pengesahan
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={formData.kota}
              onChange={(e) => setFormData({ ...formData, kota: e.target.value })}
              placeholder="Bandung"
              className="w-28 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
            />
            <span className="text-slate-400 font-bold">,</span>
            <input
              type="date"
              value={formData.tanggal_pengesahan}
              onChange={(e) => setFormData({ ...formData, tanggal_pengesahan: e.target.value })}
              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Nama Penilai / Auditor (Master Pegawai)
          </label>
          <select
            value={lookupData.pegawais.some((p) => p.nama === formData.nama_penilai) ? formData.nama_penilai : "__manual__"}
            onChange={(e) => handleSelectPegawai(e.target.value === "__manual__" ? "" : e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
          >
            <option value="__manual__">-- Lainnya / Input Manual --</option>
            {lookupData.pegawais.map((p) => (
              <option key={p.id} value={p.nama}>
                {p.nama}{p.nip ? ` (${p.nip})` : ""}
              </option>
            ))}
          </select>
          {!lookupData.pegawais.some((p) => p.nama === formData.nama_penilai) && (
            <input
              type="text"
              value={formData.nama_penilai}
              onChange={(e) => handleSelectPegawai(e.target.value)}
              placeholder="Ketik nama penilai manual..."
              className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-white"
            />
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
            NIP Penilai (untuk resolver spesimen TTE)
          </label>
          <input
            type="text"
            value={formData.nip_penilai}
            onChange={(e) => setFormData({ ...formData, nip_penilai: e.target.value })}
            placeholder="Opsional, terisi otomatis bila memilih pegawai"
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Jabatan Penilai
          </label>
          <input
            type="text"
            value={formData.jabatan_penilai}
            onChange={(e) => setFormData({ ...formData, jabatan_penilai: e.target.value })}
            placeholder="Contoh: Tim Keamanan Informasi APTIKA"
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
          />
        </div>
      </div>
    </div>
  );
}
