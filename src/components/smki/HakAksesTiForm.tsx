"use client";

import React from "react";
import { Loader2, Save, ChevronLeft, ShieldCheck } from "lucide-react";
import { useHakAksesTiForm } from "@/components/smki/useHakAksesTiForm";
import {
  SectionHeader,
  PemohonSection,
  PenandaTanganSection,
  KetentuanBox,
} from "@/components/smki/hak-akses-ti/HakAksesTiSections";
import { HakAksesTiDetailSection } from "@/components/smki/hak-akses-ti/HakAksesTiDetailSection";
import { HakAksesTiEditTeknisSection } from "@/components/smki/hak-akses-ti/HakAksesTiEditTeknisSection";

interface Props {
  mode: "create" | "edit";
  id?: string | number;
}

export default function HakAksesTiForm({ mode, id }: Props) {
  const isEdit = mode === "edit";
  const {
    router,
    lookups,
    loading,
    submitting,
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
    jenisPermohonan,
    setJenisPermohonan,
    masaMulai,
    setMasaMulai,
    masaSelesai,
    setMasaSelesai,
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
    persetujuan,
    setPersetujuan,
    jenisAksesList,
    handleSubmit,
  } = useHakAksesTiForm(isEdit, id);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 size={28} className="animate-spin text-emerald-600" />
        <p className="text-xs font-semibold text-slate-500">Memuat formulir...</p>
      </div>
    );
  }

  const formTitle = isEdit ? "Edit Formulir Hak Akses TI" : "Formulir Pengajuan Akses TI";
  const submitLabel = isEdit ? "Simpan Perubahan" : "Simpan & Ajukan";
  const submitButton = (
    <button
      type="submit"
      disabled={submitting}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50"
    >
      {submitting ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
      <span>{submitLabel}</span>
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => router.push("/smki/hak-akses-ti")}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-emerald-600 mb-1.5"
          >
            <ChevronLeft size={13} /> {isEdit ? "Daftar Hak Akses" : "Manajemen Hak Akses TI"}
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">{formTitle}</h1>
            {!isEdit && (
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                FORM-TI-2024
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Lengkapi data pemohon, detail permohonan akses, dan persetujuan ketentuan keamanan informasi.
          </p>
        </div>
        {isEdit && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => router.push("/smki/hak-akses-ti")}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 transition-all"
            >
              Batal
            </button>
            {submitButton}
          </div>
        )}
      </div>

      <PemohonSection
        isEdit={isEdit}
        namaPemohon={namaPemohon}
        setNamaPemohon={setNamaPemohon}
        nip={nip}
        setNip={setNip}
        kontak={kontak}
        setKontak={setKontak}
        jabatan={jabatan}
        setJabatan={setJabatan}
        unitKerja={unitKerja}
        setUnitKerja={setUnitKerja}
        email={email}
        setEmail={setEmail}
        lookups={lookups}
      />

      <HakAksesTiDetailSection
        isEdit={isEdit}
        lookups={lookups}
        jenisPermohonan={jenisPermohonan}
        setJenisPermohonan={setJenisPermohonan}
        masaMulai={masaMulai}
        setMasaMulai={setMasaMulai}
        masaSelesai={masaSelesai}
        setMasaSelesai={setMasaSelesai}
        jenisAksesList={jenisAksesList}
        selectedJenis={selectedJenis}
        toggleJenis={toggleJenis}
        sistemLainnya={sistemLainnya}
        setSistemLainnya={setSistemLainnya}
        keperluan={keperluan}
        setKeperluan={setKeperluan}
        sifat={sifat}
        setSifat={setSifat}
        level={level}
        setLevel={setLevel}
        waktu={waktu}
        setWaktu={setWaktu}
        waktuLainnya={waktuLainnya}
        setWaktuLainnya={setWaktuLainnya}
      />

      {!isEdit && (
        <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm p-6">
          <SectionHeader
            icon={<ShieldCheck size={18} />}
            title="Ketentuan Keamanan & Persetujuan"
            sub="Pakta integritas dan kewajiban menjaga kerahasiaan aset informasi."
          />
          <KetentuanBox persetujuan={persetujuan} setPersetujuan={setPersetujuan} />
        </section>
      )}

      <PenandaTanganSection
        atasanNama={atasanNama}
        setAtasanNama={setAtasanNama}
        atasanNip={atasanNip}
        setAtasanNip={setAtasanNip}
        pjNama={pjNama}
        setPjNama={setPjNama}
        pjNip={pjNip}
        setPjNip={setPjNip}
        agenNama={agenNama}
        setAgenNama={setAgenNama}
        agenNip={agenNip}
        setAgenNip={setAgenNip}
      />

      {isEdit && (
        <HakAksesTiEditTeknisSection
          lookups={lookups}
          keperluan={keperluan}
          setKeperluan={setKeperluan}
          sifat={sifat}
          setSifat={setSifat}
          level={level}
          setLevel={setLevel}
          waktu={waktu}
          setWaktu={setWaktu}
          waktuLainnya={waktuLainnya}
          setWaktuLainnya={setWaktuLainnya}
        />
      )}

      {!isEdit && (
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/smki/hak-akses-ti")}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-slate-600 dark:text-slate-300 text-xs font-bold hover:text-emerald-600 transition-all"
          >
            <ChevronLeft size={14} /> Batal &amp; Kembali
          </button>
          {submitButton}
        </div>
      )}
    </form>
  );
}
