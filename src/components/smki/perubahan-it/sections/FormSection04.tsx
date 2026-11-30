"use client";

import React from "react";
import type { Lampiran, PerubahanItInput } from "@/services/smki/perubahanIt";
import { Field, Section, inputCls, rupiah, type Errors } from "../formHelpers";
import { LampiranField } from "./LampiranField";

interface Props {
  values: PerubahanItInput;
  errors: Errors;
  lampiranAktif: Lampiran[];
  berkasBaru: File[];
  hapusIds: number[];
  set: <K extends keyof PerubahanItInput>(key: K, value: PerubahanItInput[K]) => void;
  bind: (key: keyof PerubahanItInput) => Record<string, unknown>;
  area: (key: keyof PerubahanItInput, placeholder: string, rows?: number) => React.ReactNode;
  onTambahBerkas: (files: File[]) => void;
  onHapusLama: (id: number) => void;
  onBatalBaru: (index: number) => void;
  onBatalHapus: () => void;
}

export function FormSection04({
  values,
  errors,
  lampiranAktif,
  berkasBaru,
  hapusIds,
  set,
  bind,
  area,
  onTambahBerkas,
  onHapusLama,
  onBatalBaru,
  onBatalHapus,
}: Props) {
  return (
    <Section
      no="04"
      title="Rencana Perubahan"
      subtitle="Uraikan solusi, mitigasi risiko, kebutuhan biaya, jadwal, dan dokumen pendukung."
    >
      <div className="grid grid-cols-1 gap-4">
        <Field id="solusi_diharapkan" label="Solusi yang Diharapkan" error={errors.solusi_diharapkan}>
          {area("solusi_diharapkan", "Solusi yang diharapkan")}
        </Field>
        <Field id="risiko_perubahan" label="Risiko Perubahan" error={errors.risiko_perubahan}>
          {area("risiko_perubahan", "Risiko yang mungkin timbul akibat perubahan")}
        </Field>
        <Field id="alternatif_perubahan" label="Alternatif Perubahan" error={errors.alternatif_perubahan}>
          {area("alternatif_perubahan", "Alternatif lain selain perubahan yang diajukan")}
        </Field>

        <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
          <Field
            id="estimasi_biaya"
            label="Biaya Perubahan"
            hint="Estimasi total biaya pelaksanaan dalam rupiah."
            error={errors.estimasi_biaya}
          >
            <input
              {...bind("estimasi_biaya")}
              inputMode="numeric"
              maxLength={22}
              value={rupiah(values.estimasi_biaya)}
              onChange={(e) => set("estimasi_biaya", e.target.value.replace(/\D/g, "").slice(0, 13))}
              placeholder="Rp 0"
              className={inputCls(!!errors.estimasi_biaya)}
            />
          </Field>

          <div>
            <Field
              id="tanggal_perubahan"
              label="Waktu Perubahan"
              hint="Tanggal dan rentang waktu pelaksanaan perubahan."
              error={errors.tanggal_perubahan || errors.jam_mulai || errors.jam_selesai}
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.4fr_1fr_1fr]">
                <input
                  {...bind("tanggal_perubahan")}
                  type="date"
                  value={values.tanggal_perubahan}
                  onChange={(e) => set("tanggal_perubahan", e.target.value)}
                  className={inputCls(!!errors.tanggal_perubahan)}
                />
                <input
                  {...bind("jam_mulai")}
                  aria-label="Jam mulai"
                  type="time"
                  value={values.jam_mulai}
                  onChange={(e) => set("jam_mulai", e.target.value)}
                  className={inputCls(!!errors.jam_mulai)}
                />
                <input
                  {...bind("jam_selesai")}
                  aria-label="Jam selesai"
                  type="time"
                  value={values.jam_selesai}
                  onChange={(e) => set("jam_selesai", e.target.value)}
                  className={inputCls(!!errors.jam_selesai)}
                />
              </div>
            </Field>
          </div>
        </div>

        <LampiranField
          lampiranAktif={lampiranAktif}
          berkasBaru={berkasBaru}
          hapusIds={hapusIds}
          error={errors.lampiran}
          onTambahBerkas={onTambahBerkas}
          onHapusLama={onHapusLama}
          onBatalBaru={onBatalBaru}
          onBatalHapus={onBatalHapus}
        />
      </div>
    </Section>
  );
}
