"use client";

import React from "react";
import { User, Briefcase, Mail, IdCard, Building2, Phone } from "lucide-react";
import { HakAksesTiLookupData } from "@/services/api";
import { inputIconCls, labelCls, SectionHeader } from "./HakAksesTiSections";

export function PemohonSection({
  isEdit,
  namaPemohon,
  setNamaPemohon,
  nip,
  setNip,
  kontak,
  setKontak,
  jabatan,
  setJabatan,
  unitKerja,
  setUnitKerja,
  email,
  setEmail,
  lookups,
}: {
  isEdit: boolean;
  namaPemohon: string;
  setNamaPemohon: (v: string) => void;
  nip: string;
  setNip: (v: string) => void;
  kontak: string;
  setKontak: (v: string) => void;
  jabatan: string;
  setJabatan: (v: string) => void;
  unitKerja: string;
  setUnitKerja: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  lookups: HakAksesTiLookupData | null;
}) {
  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm p-6">
      <SectionHeader
        icon={<User size={18} />}
        title="Data Pemohon"
        sub="Informasi identitas pegawai atau pihak ketiga yang mengajukan hak akses."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className={labelCls}>
            {isEdit ? "Nama Lengkap" : "Nama Lengkap Pemohon"}{" "}
            <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={namaPemohon}
              onChange={(e) => setNamaPemohon(e.target.value)}
              placeholder="Masukkan nama lengkap"
              className={inputIconCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>
            {isEdit ? "NIP / NIK" : "NIP / NIK / ID Vendor"}{" "}
            {isEdit && <span className="text-rose-500">*</span>}
          </label>
          <div className="relative">
            <IdCard size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
              placeholder="Masukkan nomor identitas"
              className={inputIconCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>
            {isEdit ? "Nomor Telepon / WA" : "No. HP"}{" "}
            {isEdit && <span className="text-rose-500">*</span>}
          </label>
          <div className="relative">
            <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              placeholder="Masukkan nomor handphone"
              className={inputIconCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>
            {isEdit ? "Jabatan" : "Jabatan Struktural / Fungsional"}{" "}
            {isEdit && <span className="text-rose-500">*</span>}
          </label>
          <div className="relative">
            <Briefcase size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value)}
              placeholder="Contoh: Pranata Komputer Ahli Muda"
              className={inputIconCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>
            {isEdit ? "Unit Kerja / Bidang" : "Unit Kerja / Bidang / Instansi"}{" "}
            <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={unitKerja}
              onChange={(e) => setUnitKerja(e.target.value)}
              className={inputIconCls}
            >
              <option value="">Pilih Unit Kerja / Bidang</option>
              {lookups?.unit_kerjas?.map((u) => (
                <option key={u.id_unit_kerja} value={u.id_unit_kerja}>
                  {u.nama_unit}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>{isEdit ? "Email Dinas" : "Email"}</label>
          <div className="relative">
            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Contoh: nama@jabarprov.go.id"
              className={inputIconCls}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
