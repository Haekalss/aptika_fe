"use client";

import React from "react";
import { KeyRound } from "lucide-react";
import { HakAksesFisikLookupData } from "@/services/api";

interface SignerCardProps {
  title: string;
  pegawaiId: string;
  onSelectPegawai: (id: string) => void;
  nama: string;
  onNamaChange: (v: string) => void;
  namaPlaceholder: string;
  nip: string;
  onNipChange: (v: string) => void;
  nipPlaceholder: string;
  pegawaiList?: HakAksesFisikLookupData["pegawai"];
}

function SignerCard({
  title,
  pegawaiId,
  onSelectPegawai,
  nama,
  onNamaChange,
  namaPlaceholder,
  nip,
  onNipChange,
  nipPlaceholder,
  pegawaiList,
}: SignerCardProps) {
  return (
    <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
      <label className="block font-bold text-slate-700 dark:text-slate-300 text-[11px]">
        {title}
      </label>
      <select
        value={pegawaiId}
        onChange={(e) => onSelectPegawai(e.target.value)}
        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
      >
        <option value="">— Pilih dari Master Pegawai —</option>
        {pegawaiList?.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nama}
          </option>
        ))}
      </select>
      <input
        type="text"
        value={nama}
        onChange={(e) => onNamaChange(e.target.value)}
        placeholder={namaPlaceholder}
        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
      />
      <input
        type="text"
        value={nip}
        onChange={(e) => onNipChange(e.target.value)}
        placeholder={nipPlaceholder}
        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500"
      />
    </div>
  );
}

interface Props {
  lookups: HakAksesFisikLookupData | null;
  atasanPegawaiId: string;
  onSelectAtasan: (id: string) => void;
  atasanNama: string;
  setAtasanNama: (v: string) => void;
  atasanNip: string;
  setAtasanNip: (v: string) => void;
  pjPegawaiId: string;
  onSelectPJ: (id: string) => void;
  pjNama: string;
  setPjNama: (v: string) => void;
  pjNip: string;
  setPjNip: (v: string) => void;
  agenPegawaiId: string;
  onSelectAgen: (id: string) => void;
  agenNama: string;
  setAgenNama: (v: string) => void;
  agenNip: string;
  setAgenNip: (v: string) => void;
}

export function HakAksesFisikTteSection({
  lookups,
  atasanPegawaiId,
  onSelectAtasan,
  atasanNama,
  setAtasanNama,
  atasanNip,
  setAtasanNip,
  pjPegawaiId,
  onSelectPJ,
  pjNama,
  setPjNama,
  pjNip,
  setPjNip,
  agenPegawaiId,
  onSelectAgen,
  agenNama,
  setAgenNama,
  agenNip,
  setAgenNip,
}: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-extrabold text-emerald-800 dark:text-emerald-400 text-sm flex items-center gap-1.5">
          <KeyRound size={16} className="text-emerald-600" />
          Penanda Tangan & Spesimen TTE (Atasan, PJ Perangkat, & Agen)
        </h4>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Pemohon bertanda tangan basah; 3 pejabat lainnya menggunakan spesimen TTE
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SignerCard
          title="1. Atasan Langsung Pemohon"
          pegawaiId={atasanPegawaiId}
          onSelectPegawai={onSelectAtasan}
          nama={atasanNama}
          onNamaChange={setAtasanNama}
          namaPlaceholder="Nama Atasan"
          nip={atasanNip}
          onNipChange={setAtasanNip}
          nipPlaceholder="NIP Atasan (untuk TTE)"
          pegawaiList={lookups?.pegawai}
        />
        <SignerCard
          title="2. Penanggung Jawab Perangkat"
          pegawaiId={pjPegawaiId}
          onSelectPegawai={onSelectPJ}
          nama={pjNama}
          onNamaChange={setPjNama}
          namaPlaceholder="Nama Penanggung Jawab"
          nip={pjNip}
          onNipChange={setPjNip}
          nipPlaceholder="NIP PJ (untuk TTE)"
          pegawaiList={lookups?.pegawai}
        />
        <SignerCard
          title="3. Dilaksanakan Oleh: Agen"
          pegawaiId={agenPegawaiId}
          onSelectPegawai={onSelectAgen}
          nama={agenNama}
          onNamaChange={setAgenNama}
          namaPlaceholder="Nama Agen Pelaksana"
          nip={agenNip}
          onNipChange={setAgenNip}
          nipPlaceholder="NIP Agen (untuk TTE)"
          pegawaiList={lookups?.pegawai}
        />
      </div>
    </div>
  );
}
