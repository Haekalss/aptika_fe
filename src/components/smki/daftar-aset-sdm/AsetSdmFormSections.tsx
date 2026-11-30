"use client";

import React from "react";
import { ClipboardList, GraduationCap, Plus, ShieldCheck, Trash2, User } from "lucide-react";
import { JENJANG_OPTIONS, PelatihanItem } from "@/services/smki/daftarAsetSDM";
import { Errors, FormValues, UnitOption, focus, inputCls } from "@/components/smki/daftar-aset-sdm/AsetSdmFormHelpers";

function Field({
  id,
  label,
  error,
  children,
  className = "",
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-100">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 sm:p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3.5 text-emerald-700 dark:text-emerald-400">
        {icon}
        <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-800 dark:text-slate-100">{title}</h2>
      </div>
      {children}
    </section>
  );
}

interface SectionProps {
  values: FormValues;
  errors: Errors;
  units: UnitOption[];
  set: <K extends keyof FormValues>(key: K, val: FormValues[K]) => void;
  setPelatihan: (idx: number, patch: Partial<PelatihanItem>) => void;
  addPelatihan: () => void;
  removePelatihan: (idx: number) => void;
}

export function AsetSdmFormSections({
  values,
  errors,
  units,
  set,
  setPelatihan,
  addPelatihan,
  removePelatihan,
}: SectionProps) {
  const bind = (key: keyof FormValues) => ({
    id: key as string,
    "aria-invalid": errors[key as string] ? (true as const) : undefined,
    "aria-describedby": errors[key as string] ? `${key}-err` : undefined,
  });

  return (
    <>
      <Section icon={<User size={18} aria-hidden="true" />} title="Informasi Kepegawaian">
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
          <Field id="nama" label="Nama" error={errors.nama}>
            <input {...bind("nama")} maxLength={255} value={values.nama} onChange={(e) => set("nama", e.target.value)} placeholder="Masukkan nama lengkap" className={inputCls(!!errors.nama)} />
          </Field>
          <Field id="nip" label="NIP" error={errors.nip}>
            <input {...bind("nip")} inputMode="numeric" maxLength={18} value={values.nip} onChange={(e) => set("nip", e.target.value.replace(/\D/g, ""))} placeholder="Masukkan 18 digit NIP" className={inputCls(!!errors.nip)} />
          </Field>
          <Field id="pangkat_golongan" label="Pangkat / Golongan" error={errors.pangkat_golongan}>
            <input {...bind("pangkat_golongan")} maxLength={255} value={values.pangkat_golongan} onChange={(e) => set("pangkat_golongan", e.target.value)} placeholder="Contoh: Penata / III c" className={inputCls(!!errors.pangkat_golongan)} />
          </Field>
          <Field id="jabatan" label="Jabatan" error={errors.jabatan}>
            <input {...bind("jabatan")} maxLength={255} value={values.jabatan} onChange={(e) => set("jabatan", e.target.value)} placeholder="Masukkan nama jabatan" className={inputCls(!!errors.jabatan)} />
          </Field>
          <Field id="tmt_jabatan" label="TMT Jabatan (opsional)" error={errors.tmt_jabatan}>
            <input {...bind("tmt_jabatan")} type="date" value={values.tmt_jabatan} onChange={(e) => set("tmt_jabatan", e.target.value)} className={inputCls(!!errors.tmt_jabatan)} />
          </Field>
          <Field id="unit_kerja_id" label="Unit Kerja" error={errors.unit_kerja_id}>
            <select {...bind("unit_kerja_id")} value={values.unit_kerja_id} onChange={(e) => set("unit_kerja_id", e.target.value)} className={inputCls(!!errors.unit_kerja_id)}>
              <option value="">Pilih unit kerja</option>
              {units.map((u) => (
                <option key={u.id} value={String(u.id)}>{u.nama}</option>
              ))}
            </select>
          </Field>
        </div>
      </Section>

      <Section icon={<ShieldCheck size={18} aria-hidden="true" />} title="Informasi Tim SMKI">
        <div className="flex flex-col gap-4">
          <Field id="jabatan_smki" label="Jabatan di SMKI" error={errors.jabatan_smki}>
            <input {...bind("jabatan_smki")} maxLength={255} value={values.jabatan_smki} onChange={(e) => set("jabatan_smki", e.target.value)} placeholder="Masukkan jabatan di SMKI" className={inputCls(!!errors.jabatan_smki)} />
          </Field>
          <Field id="tanggung_jawab" label="Tanggung Jawab" error={errors.tanggung_jawab}>
            <textarea {...bind("tanggung_jawab")} rows={4} value={values.tanggung_jawab} onChange={(e) => set("tanggung_jawab", e.target.value)} placeholder="Uraikan tanggung jawab dalam pengelolaan keamanan informasi" className={`${inputCls(!!errors.tanggung_jawab)} resize-y`} />
          </Field>
        </div>
      </Section>

      <Section icon={<GraduationCap size={18} aria-hidden="true" />} title="Pendidikan Terakhir">
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
          <Field id="jenjang" label="Jenjang" error={errors.jenjang}>
            <select {...bind("jenjang")} value={values.jenjang} onChange={(e) => set("jenjang", e.target.value)} className={inputCls(!!errors.jenjang)}>
              <option value="">Pilih jenjang pendidikan</option>
              {JENJANG_OPTIONS.map((j) => (
                <option key={j} value={j}>{j}</option>
              ))}
            </select>
          </Field>
          <Field id="jurusan" label="Jurusan" error={errors.jurusan}>
            <input {...bind("jurusan")} maxLength={255} value={values.jurusan} onChange={(e) => set("jurusan", e.target.value)} placeholder="Masukkan jurusan" className={inputCls(!!errors.jurusan)} />
          </Field>
          <Field id="tahun_lulus" label="Tahun Lulus" error={errors.tahun_lulus}>
            <input {...bind("tahun_lulus")} inputMode="numeric" maxLength={4} value={values.tahun_lulus} onChange={(e) => set("tahun_lulus", e.target.value.replace(/\D/g, ""))} placeholder="Masukkan tahun lulus" className={inputCls(!!errors.tahun_lulus)} />
          </Field>
        </div>
      </Section>

      <Section icon={<ClipboardList size={18} aria-hidden="true" />} title="Pelatihan yang Pernah Diikuti">
        <div className="flex flex-col gap-4">
          {values.pelatihan.map((p, i) => (
            <div key={i} className="grid grid-cols-[1fr_auto] items-end gap-3 sm:grid-cols-[1fr_8rem_auto]">
              <Field id={`pelatihan_nama_${i}`} label="Nama Pelatihan" error={errors[`pelatihan_nama_${i}`]} className="col-span-2 sm:col-span-1">
                <input
                  id={`pelatihan_nama_${i}`}
                  maxLength={255}
                  aria-invalid={errors[`pelatihan_nama_${i}`] ? true : undefined}
                  aria-describedby={errors[`pelatihan_nama_${i}`] ? `pelatihan_nama_${i}-err` : undefined}
                  value={p.nama}
                  onChange={(e) => setPelatihan(i, { nama: e.target.value })}
                  placeholder="Masukkan nama pelatihan"
                  className={inputCls(!!errors[`pelatihan_nama_${i}`])}
                />
              </Field>
              <Field id={`pelatihan_tahun_${i}`} label="Tahun" error={errors[`pelatihan_tahun_${i}`]}>
                <input
                  id={`pelatihan_tahun_${i}`}
                  inputMode="numeric"
                  maxLength={4}
                  aria-invalid={errors[`pelatihan_tahun_${i}`] ? true : undefined}
                  aria-describedby={errors[`pelatihan_tahun_${i}`] ? `pelatihan_tahun_${i}-err` : undefined}
                  value={p.tahun}
                  onChange={(e) => setPelatihan(i, { tahun: e.target.value.replace(/\D/g, "") })}
                  placeholder="Tahun"
                  className={inputCls(!!errors[`pelatihan_tahun_${i}`])}
                />
              </Field>
              <button
                type="button"
                onClick={() => removePelatihan(i)}
                aria-label={`Hapus pelatihan baris ${i + 1}`}
                className={`flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 ${focus}`}
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
          <div>
            <button
              type="button"
              onClick={addPelatihan}
              className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 ${focus}`}
            >
              <Plus size={14} aria-hidden="true" /> Tambah Pelatihan
            </button>
          </div>
        </div>
      </Section>
    </>
  );
}
