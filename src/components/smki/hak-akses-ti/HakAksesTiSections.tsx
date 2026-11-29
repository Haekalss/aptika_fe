"use client";

import React from "react";
import { PenTool, AlertTriangle } from "lucide-react";

export { PemohonSection } from "./HakAksesTiPemohonSection";

export const inputCls =
  "w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800 dark:text-white placeholder-slate-400";
export const inputIconCls = `${inputCls} pl-9`;
export const labelCls =
  "block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5";

export function SectionHeader({
  icon,
  title,
  sub,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100 dark:border-slate-800">
      <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-900/60 flex items-center justify-center text-emerald-600">
        {icon}
      </div>
      <div>
        <h2 className="text-sm font-extrabold text-slate-800 dark:text-white">
          {title}
        </h2>
        <p className="text-[11px] text-slate-400">{sub}</p>
      </div>
    </div>
  );
}

export function PenandaTanganSection({
  atasanNama,
  setAtasanNama,
  atasanNip,
  setAtasanNip,
  pjNama,
  setPjNama,
  pjNip,
  setPjNip,
  agenNama,
  setAgenNama,
  agenNip,
  setAgenNip,
}: {
  atasanNama: string;
  setAtasanNama: (v: string) => void;
  atasanNip: string;
  setAtasanNip: (v: string) => void;
  pjNama: string;
  setPjNama: (v: string) => void;
  pjNip: string;
  setPjNip: (v: string) => void;
  agenNama: string;
  setAgenNama: (v: string) => void;
  agenNip: string;
  setAgenNip: (v: string) => void;
}) {
  const signers = [
    {
      title: "Atasan Pemohon",
      nama: atasanNama,
      setNama: setAtasanNama,
      nip: atasanNip,
      setNip: setAtasanNip,
    },
    {
      title: "Penanggung Jawab Perangkat",
      nama: pjNama,
      setNama: setPjNama,
      nip: pjNip,
      setNip: setPjNip,
    },
    {
      title: "Agen Pelaksana",
      nama: agenNama,
      setNama: setAgenNama,
      nip: agenNip,
      setNip: setAgenNip,
    },
  ];

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm p-6">
      <SectionHeader
        icon={<PenTool size={18} />}
        title="Penanda Tangan Dokumen"
        sub="Nama dan NIP pejabat untuk spesimen TTE pada dokumen resmi."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {signers.map((s) => (
          <div
            key={s.title}
            className="rounded-xl border border-slate-200 dark:border-slate-700 p-4"
          >
            <p className="text-xs font-extrabold text-slate-800 dark:text-white mb-3">
              {s.title}
            </p>
            <label className={labelCls}>Nama</label>
            <input
              type="text"
              value={s.nama}
              onChange={(e) => s.setNama(e.target.value)}
              placeholder="Nama penanda tangan"
              className={`${inputCls} mb-3`}
            />
            <label className={labelCls}>NIP</label>
            <input
              type="text"
              value={s.nip}
              onChange={(e) => s.setNip(e.target.value)}
              placeholder="NIP (untuk spesimen TTE)"
              className={inputCls}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export function KetentuanBox({
  persetujuan,
  setPersetujuan,
}: {
  persetujuan: boolean;
  setPersetujuan: (v: boolean) => void;
}) {
  return (
    <div className="rounded-xl border border-amber-200/70 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-5">
      <p className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300 mb-3">
        <AlertTriangle size={14} /> Ketentuan Pengguna (Syarat &amp; Ketentuan)
      </p>
      <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
        <li>
          User harus menyetujui dan mematuhi kebijakan keamanan informasi,
          kebijakan pengamanan Sistem/Aplikasi dan prosedur terkait.
        </li>
        <li>
          User dilarang mengalihkan dan/atau meminjamkan hak akses kepada pihak
          lain.
        </li>
        <li>
          User dilarang menyalahgunakan hak akses untuk kepentingan selain
          penugasan yang telah ditetapkan.
        </li>
        <li>
          Pelanggaran terhadap kebijakan akan menyebabkan pencabutan akses,
          tindakan disiplin, dan sanksi sesuai peraturan yang berlaku.
        </li>
      </ol>
      <label className="flex items-start gap-3 mt-4 pt-4 border-t border-amber-200/70 dark:border-amber-900/50 cursor-pointer">
        <input
          type="checkbox"
          checked={persetujuan}
          onChange={(e) => setPersetujuan(e.target.checked)}
          className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
        />
        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
          Saya menyetujui seluruh ketentuan keamanan informasi yang berlaku.
          <span className="block text-[10.5px] font-medium text-slate-400 mt-0.5">
            Dengan mencentang ini, pemohon menyatakan bahwa data yang diisi
            adalah benar dan siap menanggung konsekuensi hukum atas
            penyalahgunaan akses.
          </span>
        </span>
      </label>
    </div>
  );
}
