"use client";

import React from "react";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import {
  VirtualizationForm,
  VirtualizationRow,
  control,
  panel,
  primary,
  secondary,
} from "@/components/smki/virtualisasi/virtualisasiTypes";

function Section({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`${panel} p-5 sm:p-6`}>
      <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
          {number}
        </span>
        <div>
          <h2 className="text-xs font-extrabold uppercase text-slate-700 dark:text-slate-200">{title}</h2>
          <p className="mt-1 text-[11px] text-slate-400">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

interface VirtualisasiFormViewProps {
  draft: VirtualizationForm;
  activeFormId: string | null;
  errorMessage: string;
  storageReady: boolean;
  saving: boolean;
  onBack: () => void;
  onUpdateDraft: (field: keyof Omit<VirtualizationForm, "rows">, value: string) => void;
  onUpdateRow: (id: number, field: keyof Omit<VirtualizationRow, "id">, value: string) => void;
  onAddRow: () => void;
  onRemoveRow: (id: number) => void;
  onSave: (status: "Draf" | "Tersimpan") => void;
}

export default function VirtualisasiFormView({
  draft,
  activeFormId,
  errorMessage,
  storageReady,
  saving,
  onBack,
  onUpdateDraft,
  onUpdateRow,
  onAddRow,
  onRemoveRow,
  onSave,
}: VirtualisasiFormViewProps) {
  return (
    <div className="space-y-5 pb-8">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-600">
        <ArrowLeft size={15} /> Manajemen Aset Virtualisasi
      </button>
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {activeFormId ? "Edit Formulir Aset Virtualisasi" : "Tambah Aset Virtualisasi"}
        </h1>
        <p className="mt-2 text-xs text-slate-400">Isi informasi server fisik dan daftar instance untuk menghasilkan dokumen FR-035.</p>
      </div>

      <Section number="01" title="Detail Dokumen" description="Informasi pada kop formulir resmi.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {([
            ["noDokumen", "No. Dokumen"],
            ["noRevisi", "No. Revisi"],
            ["tanggalBerlaku", "Tanggal Berlaku"],
          ] as const).map(([field, label]) => (
            <label key={field} className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {label} <span className="text-red-500">*</span>
              <input value={draft[field]} onChange={(event) => onUpdateDraft(field, event.target.value)} className={`${control} mt-1.5`} />
            </label>
          ))}
        </div>
      </Section>

      <Section number="02" title="Informasi Aset TI (Server Fisik)" description="Identitas server fisik yang menjadi host virtualisasi.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {([
            ["kodeAset", "Kode Aset", "Contoh: 001/TI/APTIKA"],
            ["namaAset", "Nama Aset", "Nama server fisik"],
            ["lokasiAset", "Lokasi Aset", "Data Center / Unit Kerja"],
          ] as const).map(([field, label, placeholder]) => (
            <label key={field} className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {label} <span className="text-red-500">*</span>
              <input value={draft[field]} onChange={(event) => onUpdateDraft(field, event.target.value)} placeholder={placeholder} className={`${control} mt-1.5`} />
            </label>
          ))}
        </div>
      </Section>

      <Section number="03" title="Detail Sistem dan Jaringan" description="Nama instance, platform virtualisasi, alamat IP, hostname, dan deskripsi.">
        <div className="space-y-4">
          {draft.rows.map((row, index) => (
            <div key={row.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/30">
              <label className="mb-4 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Kode Aset <span className="text-red-500">*</span>
                <input value={row.kodeAset} onChange={(event) => onUpdateRow(row.id, "kodeAset", event.target.value)} className={`${control} mt-1.5`} placeholder={`Contoh: ${String(index + 1).padStart(3, "0")}/VIRT/APTIKA`} />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Nama Instance <span className="text-red-500">*</span>
                  <input value={row.namaInstance} onChange={(event) => onUpdateRow(row.id, "namaInstance", event.target.value)} className={`${control} mt-1.5`} placeholder="Server Pengujian Uji" />
                </label>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Tipe Virtualisasi <span className="text-red-500">*</span>
                  <input value={row.tipeVirtualisasi} onChange={(event) => onUpdateRow(row.id, "tipeVirtualisasi", event.target.value)} className={`${control} mt-1.5`} placeholder="Proxmox" />
                </label>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Alamat IP
                  <input value={row.alamat} onChange={(event) => onUpdateRow(row.id, "alamat", event.target.value)} className={`${control} mt-1.5`} placeholder="192.0.2.14" />
                </label>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Hostname
                  <input value={row.hostname} onChange={(event) => onUpdateRow(row.id, "hostname", event.target.value)} className={`${control} mt-1.5`} placeholder="vm-uji-05.test" />
                </label>
              </div>
              <label className="mt-4 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Deskripsi
                <textarea value={row.deskripsi} onChange={(event) => onUpdateRow(row.id, "deskripsi", event.target.value)} rows={3} className={`${control} mt-1.5 min-h-[90px] resize-y`} placeholder="Mesin virtual untuk uji coba aplikasi." />
              </label>
              {draft.rows.length > 1 && (
                <div className="mt-4 flex justify-end">
                  <button type="button" onClick={() => onRemoveRow(row.id)} aria-label={`Hapus instance ${index + 1}`} className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40">
                    <Trash2 size={14} /> Hapus Instance
                  </button>
                </div>
              )}
            </div>
          ))}
          <div className="flex justify-end">
            <button type="button" onClick={onAddRow} className={secondary}><Plus size={15} /> Tambah Instance</button>
          </div>
        </div>
      </Section>

      <Section number="04" title="Spesifikasi dan Klasifikasi" description="Spesifikasi, pemilik, dan klasifikasi informasi.">
        <div className="space-y-4">
          {draft.rows.map((row) => (
            <div key={`spec-${row.id}`} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/30">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Spesifikasi <span className="text-red-500">*</span>
                <input value={row.spesifikasi} onChange={(event) => onUpdateRow(row.id, "spesifikasi", event.target.value)} className={`${control} mt-1.5`} placeholder="Ubuntu Server, 2 vCPU, RAM 4 GB, storage 50 GB" />
              </label>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Pemilik <span className="text-red-500">*</span>
                  <input value={row.pemilik} onChange={(event) => onUpdateRow(row.id, "pemilik", event.target.value)} className={`${control} mt-1.5`} placeholder="Unit Uji Coba" />
                </label>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Klasifikasi <span className="text-red-500">*</span>
                  <select value={row.klasifikasi} onChange={(event) => onUpdateRow(row.id, "klasifikasi", event.target.value)} className={`${control} mt-1.5`}>
                    <option value="">Pilih</option>
                    <option value="Rahasia">Rahasia</option>
                    <option value="Internal">Internal</option>
                    <option value="Publik">Publik</option>
                  </select>
                </label>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {errorMessage && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{errorMessage}</p>
      )}
      <div className={`${panel} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between`}>
        <div>
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Simpan formulir aset virtualisasi?</p>
          <p className="mt-1 text-[10px] text-slate-400">Simpan memerlukan isian lengkap. Draf dapat dilengkapi kemudian.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onBack} disabled={!storageReady} className={secondary}>Batal</button>
          <button type="button" onClick={() => onSave("Draf")} disabled={!storageReady || saving} className={secondary}>
            {saving ? "Menyimpan..." : "Simpan Draft"}
          </button>
          <button type="button" onClick={() => onSave("Tersimpan")} disabled={!storageReady || saving} className={primary}>
            <Save size={15} /> {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}
