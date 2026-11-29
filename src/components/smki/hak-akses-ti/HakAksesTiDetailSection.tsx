"use client";

import React from "react";
import {
  Lock,
  Monitor,
  Wifi,
  Database,
  AppWindow,
  Laptop,
  CircleDot,
  Clock,
  ShieldCheck,
  Check,
  Tags,
  Info,
  Layers,
} from "lucide-react";
import { SIFAT_OPTIONS } from "@/components/smki/useHakAksesTiForm";
import { HakAksesTiLookupData } from "@/services/api";
import { inputCls, labelCls, SectionHeader } from "./HakAksesTiSections";

const JENIS_ICONS: Record<string, React.ReactNode> = {
  "OS (Admin)": <Monitor size={15} />,
  Internet: <Wifi size={15} />,
  Database: <Database size={15} />,
  Aplikasi: <AppWindow size={15} />,
  Teleworking: <Laptop size={15} />,
  Lainnya: <Tags size={15} />,
};

const WAKTU_OPTIONS = [
  { value: "Jam Kerja", label: "Jam Kerja", desc: "08.00 – 16.30", icon: <Clock size={16} /> },
  { value: "24 Jam", label: "24 Jam Full", desc: "Shift / Maintenance", icon: <CircleDot size={16} /> },
  { value: "Lainnya", label: "Lainnya", desc: "Jadwal Spesifik", icon: <Clock size={16} /> },
];

interface Props {
  isEdit: boolean;
  lookups: HakAksesTiLookupData | null;
  jenisPermohonan: string;
  setJenisPermohonan: (v: string) => void;
  masaMulai: string;
  setMasaMulai: (v: string) => void;
  masaSelesai: string;
  setMasaSelesai: (v: string) => void;
  jenisAksesList: Array<{ id_jenis_akses?: number; nama_akses?: string }>;
  selectedJenis: number[];
  toggleJenis: (id: number) => void;
  sistemLainnya: string;
  setSistemLainnya: (v: string) => void;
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

export function HakAksesTiDetailSection({
  isEdit,
  lookups,
  jenisPermohonan,
  setJenisPermohonan,
  masaMulai,
  setMasaMulai,
  masaSelesai,
  setMasaSelesai,
  jenisAksesList,
  selectedJenis,
  toggleJenis,
  sistemLainnya,
  setSistemLainnya,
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
    <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm p-6">
      <SectionHeader
        icon={<Lock size={18} />}
        title="Detail Permohonan Akses"
        sub="Tentukan jenis tindakan permohonan dan target aset informasi yang akan diakses."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <div>
          <label className={labelCls}>
            Jenis Permohonan <span className="text-rose-500">*</span>
          </label>
          <select value={jenisPermohonan} onChange={(e) => setJenisPermohonan(e.target.value)} className={inputCls}>
            <option value="">Pilih Jenis Permohonan</option>
            {lookups?.jenis_permohonans?.map((j) => (
              <option key={j.id_jenis_permohonan} value={j.id_jenis_permohonan}>
                {j.nama_jenis}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className={labelCls}>
            Masa Berlaku <span className="text-rose-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            <input type="date" value={masaMulai} onChange={(e) => setMasaMulai(e.target.value)} className={inputCls} />
            <span className="text-xs font-bold text-slate-400 whitespace-nowrap">sampai</span>
            <input type="date" value={masaSelesai} onChange={(e) => setMasaSelesai(e.target.value)} className={inputCls} />
          </div>
        </div>
      </div>

      <div className="mb-3">
        <label className={labelCls}>
          Sistem / Aplikasi / Aset yang Diakses <span className="text-rose-500">*</span>
        </label>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Pilih satu atau lebih
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
          {jenisAksesList.map((j) => {
            const selected = selectedJenis.includes(j.id_jenis_akses!);
            return (
              <button type="button" key={j.id_jenis_akses} onClick={() => toggleJenis(j.id_jenis_akses!)} className="flex items-center gap-2.5 text-left group">
                <span className={`w-4 h-4 rounded-[3px] border flex items-center justify-center flex-shrink-0 transition-all ${selected ? "bg-emerald-600 border-emerald-600" : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"}`}>
                  {selected && <Check size={11} className="text-white" strokeWidth={3} />}
                </span>
                <span className={selected ? "text-emerald-600" : "text-slate-400"}>
                  {JENIS_ICONS[j.nama_akses || ""] || <Tags size={15} />}
                </span>
                <span className={`text-xs font-semibold ${selected ? "text-slate-800 dark:text-white" : "text-slate-500 dark:text-slate-400"}`}>
                  {j.nama_akses}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mb-5 flex justify-end">
        <input
          type="text"
          value={sistemLainnya}
          onChange={(e) => setSistemLainnya(e.target.value)}
          placeholder="Lain-lain (Sebutkan spesifikasi sistem)"
          className={`${inputCls} md:w-1/2`}
        />
      </div>

      {!isEdit && (
        <>
          <div className="mb-5">
            <label className={labelCls}>Keperluan / Alasan Pemberian Akses</label>
            <textarea
              rows={3}
              value={keperluan}
              onChange={(e) => setKeperluan(e.target.value)}
              placeholder="Jelaskan secara detail alasan permohonan hak akses ini untuk mendukung penyelesaian tugas kedinasan..."
              className={`${inputCls} resize-none`}
            />
            <p className="flex items-center gap-1.5 text-[10.5px] text-slate-400 mt-1.5">
              <Info size={12} /> Justifikasi yang kuat mempercepat proses verifikasi oleh Tim Keamanan Informasi.
            </p>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3">
                <ShieldCheck size={13} /> Sifat Masa Berlaku Akses
              </p>
              <div className="grid grid-cols-2 gap-3">
                {SIFAT_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => setSifat(opt.value)}
                    className={`flex items-start gap-3 px-3.5 py-3 rounded-xl border text-left transition-all ${opt.value === "Permanen" ? "col-span-2 md:col-span-1" : ""} ${sifat === opt.value ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30" : "border-slate-200 dark:border-slate-700 hover:border-emerald-300"}`}
                  >
                    <span className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${sifat === opt.value ? "border-emerald-600" : "border-slate-300 dark:border-slate-600"}`}>
                      {sifat === opt.value && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
                    </span>
                    <span>
                      <span className="block text-xs font-bold text-slate-800 dark:text-white">{opt.value}</span>
                      <span className="block text-[10.5px] text-slate-400 mt-0.5">{opt.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-1">
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3">
                <Layers size={13} /> Tingkatan / Level Akses
              </p>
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

          <div className="border-t border-slate-100 dark:border-slate-800 pt-5 mt-5">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3">
              <Clock size={13} /> Jadwal Waktu Akses
            </p>
            <div className="grid grid-cols-3 gap-3">
              {WAKTU_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setWaktu(opt.value)}
                  className={`flex flex-col items-center gap-1.5 px-2 py-3.5 rounded-xl border text-center transition-all ${waktu === opt.value ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30" : "border-slate-200 dark:border-slate-700 hover:border-emerald-300"}`}
                >
                  <span className={waktu === opt.value ? "text-emerald-600" : "text-slate-400"}>{opt.icon}</span>
                  <span className="text-[11px] font-bold text-slate-800 dark:text-white">{opt.label}</span>
                  <span className="text-[9.5px] text-slate-400">{opt.desc}</span>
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
        </>
      )}
    </section>
  );
}
