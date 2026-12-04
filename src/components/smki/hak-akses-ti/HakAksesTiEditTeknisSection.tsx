"use client";

import React from "react";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import { SIFAT_OPTIONS } from "@/components/smki/useHakAksesTiForm";
import { HakAksesTiLookupData } from "@/services/api";
import { inputCls, labelCls, SectionHeader } from "./HakAksesTiSections";

interface Props {
  lookups: HakAksesTiLookupData | null;
  keperluan: string;
  setKeperluan: (v: string) => void;
  sifat: string;
  setSifat: (v: string) => void;
  level: string;
  setLevel: (v: string) => void;
  waktu: string;
  setWaktu: (v: string) => void;
  waktuLainnya: string;
  setWaktuLainnya: (v: string) => void;
}

const EDIT_WAKTU_OPTIONS = [
  { value: "Jam Kerja", label: "Jam Kerja (08.00 – 17.00)" },
  { value: "24 Jam", label: "24 Jam" },
  { value: "Lainnya", label: "Lainnya (Spesifik)" },
];

export function HakAksesTiEditTeknisSection({
  lookups,
  keperluan,
  setKeperluan,
  sifat,
  setSifat,
  level,
  setLevel,
  waktu,
  setWaktu,
  waktuLainnya,
  setWaktuLainnya,
}: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <section className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm p-6">
        <SectionHeader
          icon={<ShieldCheck size={18} />}
          title="Kebutuhan Teknis"
          sub="Detail fungsional, operasional, dan area akses yang diminta."
        />

        <div className="mb-5">
          <label className={labelCls}>
            Keperluan / Alasan Akses <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={4}
            value={keperluan}
            onChange={(e) => setKeperluan(e.target.value)}
            placeholder="Jelaskan secara detail alasan permohonan hak akses ini..."
            className={`${inputCls} resize-none`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div>
            <label className={labelCls}>
              Sifat Akses <span className="text-rose-500">*</span>
            </label>
            <div className="flex flex-col gap-2.5">
              {SIFAT_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setSifat(opt.value)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border text-left transition-all ${sifat === opt.value ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30" : "border-slate-200 dark:border-slate-700 hover:border-emerald-300"}`}
                >
                  <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${sifat === opt.value ? "border-emerald-600" : "border-slate-300 dark:border-slate-600"}`}>
                    {sifat === opt.value && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-white">{opt.value}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>
              Level / Area Akses <span className="text-rose-500">*</span>
            </label>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className={inputCls}>
              <option value="">Level/Area Hak Akses</option>
              {lookups?.level_akses?.map((l) => (
                <option key={l.id_level_akses} value={l.id_level_akses}>
                  {l.nama_level}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>
            Waktu Akses <span className="text-rose-500">*</span>
          </label>
          <div className="flex flex-col gap-2.5">
            {EDIT_WAKTU_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                onClick={() => setWaktu(opt.value)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border text-left transition-all ${waktu === opt.value ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30" : "border-slate-200 dark:border-slate-700 hover:border-emerald-300"}`}
              >
                <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${waktu === opt.value ? "border-emerald-600" : "border-slate-300 dark:border-slate-600"}`}>
                  {waktu === opt.value && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-white">{opt.label}</span>
              </button>
            ))}
          </div>
          {waktu === "Lainnya" && (
            <input
              type="text"
              value={waktuLainnya}
              onChange={(e) => setWaktuLainnya(e.target.value)}
              placeholder="Sebutkan jadwal waktu akses khusus..."
              className={`${inputCls} mt-2.5`}
            />
          )}
        </div>
      </section>

      <aside className="lg:col-span-1">
        <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 lg:sticky lg:top-6">
          <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4">
            Ketentuan &amp; Syarat
          </h3>
          <ul className="space-y-3 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            <li className="flex gap-2"><span className="text-emerald-500 mt-1">•</span> Hak akses bersifat personal dan rahasia.</li>
            <li className="flex gap-2"><span className="text-emerald-500 mt-1">•</span> Password wajib diganti setiap 90 hari sesuai standar SMKI.</li>
            <li className="flex gap-2"><span className="text-emerald-500 mt-1">•</span> Dilarang menggunakan hak akses di luar keperluan dinas.</li>
            <li className="flex gap-2"><span className="text-emerald-500 mt-1">•</span> Segala aktivitas akses dicatat dalam sistem log audit.</li>
            <li className="flex gap-2"><span className="text-emerald-500 mt-1">•</span> Pelanggaran akan dikenakan sanksi sesuai UU ITE.</li>
          </ul>
          <div className="mt-5 p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 flex items-start gap-2.5">
            <AlertTriangle size={14} className="text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-[10.5px] font-semibold text-amber-800 dark:text-amber-300 leading-relaxed">
              Penting: Perubahan pada level akses memerlukan verifikasi ulang oleh Manajer Keamanan Informasi.
            </p>
          </div>
        </section>
      </aside>
    </div>
  );
}
