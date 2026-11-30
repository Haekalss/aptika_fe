"use client";

import React from "react";
import { User } from "lucide-react";
import { JENIS_OPTIONS, RISIKO_OPTIONS, type PerubahanItInput, type PerubahanItLookup } from "@/services/smki/perubahanIt";
import { Field, RadioCards, ReadonlyBox, Section, type Errors } from "../formHelpers";

interface Props {
  pemohonNama: string;
  values: PerubahanItInput;
  errors: Errors;
  lookup: PerubahanItLookup;
  set: <K extends keyof PerubahanItInput>(key: K, value: PerubahanItInput[K]) => void;
  text: (key: keyof PerubahanItInput, placeholder: string, max?: number) => React.ReactNode;
  area: (key: keyof PerubahanItInput, placeholder: string, rows?: number) => React.ReactNode;
  select: (key: keyof PerubahanItInput, placeholder: string, options: { value: string; label: string }[]) => React.ReactNode;
}

export function FormSections01To03({ pemohonNama, values, errors, lookup, set, text, area, select }: Props) {
  return (
    <>
      <Section no="01" title="Informasi Pemohon" subtitle="Identitas dan kontak pemohon untuk administrasi permintaan perubahan.">
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">Pemohon</p>
            <ReadonlyBox>
              <span className="flex items-center justify-between gap-2">
                {pemohonNama}
                <User size={14} className="text-slate-400" aria-hidden="true" />
              </span>
            </ReadonlyBox>
          </div>
          <Field id="nomor_dokumen" label="Nomor Dokumen" hint="Tercetak pada kop formulir (No. Dokumen)." error={errors.nomor_dokumen}>
            {text("nomor_dokumen", "Contoh: FR-015/KOM.03.05/SANDIKAMI", 100)}
          </Field>
          <Field id="unit_kerja_id" label="Unit Kerja" error={errors.unit_kerja_id}>
            {select("unit_kerja_id", "Pilih unit kerja", lookup.unit_kerja.map((u) => ({ value: String(u.id), label: u.nama })))}
          </Field>
          <Field id="perangkat_daerah" label="Perangkat Daerah" error={errors.perangkat_daerah}>
            {select("perangkat_daerah", "Pilih perangkat daerah", lookup.perangkat_daerah.map((p) => ({ value: p, label: p })))}
          </Field>
          <Field
            id="nomor_surat_kontak"
            label="Nomor Surat / Contact Person"
            hint="Cantumkan nomor surat atau kontak yang dapat dihubungi untuk koordinasi."
            error={errors.nomor_surat_kontak}
            className="md:col-span-2"
          >
            {text("nomor_surat_kontak", "Contoh: Nama · email@instansi.go.id")}
          </Field>
        </div>
      </Section>

      <Section no="02" title="Informasi Perubahan" subtitle="Jelaskan jenis, tujuan, dan rincian teknis perubahan yang diajukan.">
        <div className="grid grid-cols-1 gap-4">
          <Field id="judul" label="Judul Perubahan" error={errors.judul}>
            {text("judul", "Contoh: Peningkatan kapasitas server aplikasi")}
          </Field>
          <RadioCards
            name="jenis_perubahan"
            legend="Jenis Perubahan"
            options={JENIS_OPTIONS}
            value={values.jenis_perubahan}
            error={errors.jenis_perubahan}
            cols="md:grid-cols-3"
            onChange={(v) => set("jenis_perubahan", v)}
          />
          <Field id="perubahan_diharapkan" label="Perubahan yang Diharapkan" error={errors.perubahan_diharapkan}>
            {area("perubahan_diharapkan", "Jelaskan perubahan yang diharapkan")}
          </Field>
          <Field id="latar_belakang" label="Latar Belakang Perubahan" error={errors.latar_belakang}>
            {area("latar_belakang", "Jelaskan alasan perubahan diperlukan")}
          </Field>
          <Field id="rincian_perubahan" label="Rincian atas Perubahan yang Diajukan" error={errors.rincian_perubahan}>
            {area("rincian_perubahan", "Uraikan rincian perubahan")}
          </Field>
        </div>
      </Section>

      <Section
        no="03"
        title="Risiko Jika Perubahan Tidak Dilakukan"
        subtitle="Nilai dampak terhadap layanan apabila perubahan tidak dilaksanakan."
      >
        <div className="grid grid-cols-1 gap-4">
          <RadioCards
            name="tingkat_risiko"
            legend="Kriteria Risiko"
            options={RISIKO_OPTIONS}
            value={values.tingkat_risiko}
            error={errors.tingkat_risiko}
            cols="sm:grid-cols-2 lg:grid-cols-5"
            onChange={(v) => set("tingkat_risiko", v)}
          />
          <Field id="keterangan_risiko" label="Keterangan Risiko" error={errors.keterangan_risiko}>
            {area("keterangan_risiko", "Keterangan tambahan terkait risiko")}
          </Field>
        </div>
      </Section>
    </>
  );
}
