import React from "react";
import SpesimenSayaCard from "../SpesimenSayaCard";
import { Section, TahapCard } from "../formHelpers";
import { PerubahanIt, PerubahanItInput } from "@/services/smki/perubahanIt";

interface TahapanOtorisasiSectionProps {
  authUserId?: string | number | null;
  refreshLookup: () => void;
  pemohonNama: string;
  item: PerubahanIt | null;
  values: PerubahanItInput;
  opsiPengguna: { value: string; label: string }[];
  set: (k: keyof PerubahanItInput, v: string) => void;
  errors: Record<string, string>;
}

export default function TahapanOtorisasiSection({
  authUserId,
  refreshLookup,
  pemohonNama,
  item,
  values,
  opsiPengguna,
  set,
  errors,
}: TahapanOtorisasiSectionProps) {
  return (
    <Section
      no="05"
      title="Penerimaan, Persetujuan, dan Pelaksanaan"
      subtitle="Pengesahan dilakukan berurutan oleh pemohon, koordinator, penanggung jawab, dan agen."
    >
      <SpesimenSayaCard userId={authUserId} onChanged={refreshLookup} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TahapCard
          no={1}
          judul="Dibuat Oleh"
          peran="Pemohon"
          nama={pemohonNama === "-" ? null : pemohonNama}
          tanggal={item?.tanggal ?? new Date().toISOString().slice(0, 10)}
          ttdSelesai={!!item?.tanggal_diajukan}
          ttdTeks={item?.tanggal_diajukan ? "Telah diajukan" : "Menunggu pengajuan"}
          userId={item?.created_by ?? authUserId}
        />
        <TahapCard
          no={2}
          judul="Diterima Oleh"
          peran="Koordinator Agen"
          nama={item?.diterima_oleh_nama ?? null}
          tanggal={item?.diterima_pada ?? null}
          ttdSelesai={!!item?.diterima_pada}
          ttdTeks={item?.diterima_pada ? "Telah diterima" : "Pilih nama untuk menampilkan spesimen"}
          userId={values.diterima_oleh_id}
          namaId="diterima_oleh_id"
          namaValue={values.diterima_oleh_id}
          namaOptions={opsiPengguna}
          namaPlaceholder="Pilih koordinator agen"
          onNamaChange={(v) => set("diterima_oleh_id", v)}
          error={errors.diterima_oleh_id}
        />
        <TahapCard
          no={3}
          judul="Disetujui Oleh"
          peran="Penanggung Jawab Perangkat"
          nama={item?.disetujui_oleh_nama ?? null}
          tanggal={item?.disetujui_pada ?? null}
          ttdSelesai={!!item?.disetujui_pada}
          ttdTeks={item?.disetujui_pada ? "Telah disetujui" : "Pilih nama untuk menampilkan spesimen"}
          userId={values.disetujui_oleh_id}
          namaId="disetujui_oleh_id"
          namaValue={values.disetujui_oleh_id}
          namaOptions={opsiPengguna}
          namaPlaceholder="Pilih penanggung jawab"
          onNamaChange={(v) => set("disetujui_oleh_id", v)}
          error={errors.disetujui_oleh_id}
        />
        <TahapCard
          no={4}
          judul="Dilaksanakan Oleh"
          peran="Agen"
          nama={item?.dilaksanakan_oleh_nama ?? null}
          tanggal={item?.dilaksanakan_pada ?? null}
          ttdSelesai={!!item?.dilaksanakan_pada}
          ttdTeks={item?.dilaksanakan_pada ? "Telah dilaksanakan" : "Pilih nama untuk menampilkan spesimen"}
          userId={values.dilaksanakan_oleh_id}
          namaId="dilaksanakan_oleh_id"
          namaValue={values.dilaksanakan_oleh_id}
          namaOptions={opsiPengguna}
          namaPlaceholder="Pilih agen pelaksana"
          onNamaChange={(v) => set("dilaksanakan_oleh_id", v)}
          error={errors.dilaksanakan_oleh_id}
        />
      </div>
    </Section>
  );
}
