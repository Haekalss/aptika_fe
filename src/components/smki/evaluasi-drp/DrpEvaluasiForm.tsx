"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import HeroBanner from "@/components/smki/pelaporan-insiden/HeroBanner";
import FormActions from "@/components/smki/pelaporan-insiden/FormActions";
import FormField from "@/components/ui/FormField";
import SectionTitle from "@/components/ui/SectionTitle";
import {
  createDrpEvaluasi, updateDrpEvaluasi, fetchDrpEvaluasiDetail, drpEvaluasiErrMsg,
  DrpChecklist, DrpProses, DrpTim, DrpWaktu,
} from "@/services/smki/drpEvaluasiService";
import {
  ChecklistBcpSection, DrpSignState, EvaluasiProsesSection, EvaluasiTimSection,
  EvaluasiWaktuSection, PengesahanLampiranSection, drpAreaCls as areaCls, drpInputCls as inputCls,
} from "./DrpEvaluasiSections";
import {
  DrpMetaFields, emptyChecklist, emptyMeta, emptyProses, emptySign, emptyTim, emptyWaktu,
  normalizeMetaFromDetail, normalizeRowsFromDetail, normalizeSignFromDetail,
} from "./drpEvaluasiHelpers";
import { validateAndBuildDrpPayload } from "./drpEvaluasiPayload";

interface Props {
  mode: "create" | "edit";
  id?: string | number;
}

/** Organism: form tambah/ubah Laporan Evaluasi Pengujian DRP FR-039 (pola halaman Tambah Laporan FR-016). */
export default function DrpEvaluasiForm({ mode, id }: Props) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const back = () => router.push("/smki/evaluasi-drp");

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const [meta, setMeta] = useState<DrpMetaFields>(emptyMeta);
  const [waktu, setWaktu] = useState<DrpWaktu[]>([emptyWaktu()]);
  const [proses, setProses] = useState<DrpProses[]>([emptyProses()]);
  const [tim, setTim] = useState<DrpTim[]>([emptyTim()]);
  const [checklist, setChecklist] = useState<DrpChecklist>(emptyChecklist);
  const [sign, setSign] = useState<DrpSignState>(emptySign);

  const setMetaField = <K extends keyof DrpMetaFields>(key: K, val: DrpMetaFields[K]) =>
    setMeta((prev) => ({ ...prev, [key]: val }));

  useEffect(() => {
    if (!isEdit || !id) return;
    (async () => {
      try {
        const res = await fetchDrpEvaluasiDetail(id);
        if (res?.success) {
          const d = res.data;
          setMeta(normalizeMetaFromDetail(d));
          const rows = normalizeRowsFromDetail(d);
          setWaktu(rows.waktu);
          setProses(rows.proses);
          setTim(rows.tim);
          setChecklist({ ...emptyChecklist(), ...(d.checklist || {}) });
          setSign(normalizeSignFromDetail(d));
        }
      } catch (err) {
        toast.error(drpEvaluasiErrMsg(err, "Gagal memuat data laporan evaluasi DRP."));
        router.push("/smki/evaluasi-drp");
      } finally {
        setLoading(false);
      }
    })();
  }, [isEdit, id, router]);

  const patch = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>, idx: number, p: Partial<T>) =>
    setter((prev) => prev.map((r, i) => (i === idx ? { ...r, ...p } : r)));
  const drop = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>, idx: number) =>
    setter((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error, payload } = validateAndBuildDrpPayload(meta, waktu, proses, tim, checklist, sign);
    if (error || !payload) {
      toast.error(error || "Data tidak valid.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateDrpEvaluasi(id, payload);
        toast.success("Laporan evaluasi DRP berhasil diperbarui.");
      } else {
        await createDrpEvaluasi(payload);
        toast.success("Laporan evaluasi DRP berhasil disimpan.");
      }
      back();
    } catch (err) {
      toast.error(drpEvaluasiErrMsg(err, "Gagal menyimpan laporan evaluasi DRP."));
    } finally {
      setSubmitting(false);
    }
  };

  const divider = <div className="border-t border-slate-100 dark:border-slate-800" />;
  const pageTitle = isEdit ? "Edit Evaluasi Pengujian DRP" : "Tambah Evaluasi Pengujian DRP";
  const crumbTitle = isEdit ? "Edit Evaluasi DRP" : "Tambah Evaluasi DRP";
  const submitLabel = isEdit ? "Simpan Perubahan" : "Simpan Laporan Evaluasi DRP";

  return (
    <div className="flex flex-col gap-6 pb-12">
      <HeroBanner
        title={pageTitle}
        subtitle="FORMULIR LAPORAN EVALUASI DAN PENGUJIAN DRP (FR-039) - Lengkapi data pengujian, evaluasi, check list BCP, dan pengesahan."
        breadcrumb={[
          { label: "Daftar Evaluasi DRP", href: "/smki/evaluasi-drp" },
          { label: crumbTitle },
        ]}
        docNo="FR-039/KOM.03.05/SANDIKAMI"
      />
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white">
            Laporan Evaluasi DRP — Pengujian, Evaluasi, Check List BCP & Pengesahan
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Tanda * menunjukkan isian wajib.</p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">
            <Loader2 size={22} className="animate-spin mx-auto mb-2" />
            Memuat data laporan evaluasi DRP...
          </div>
        ) : (
          <div className={submitting ? "pointer-events-none opacity-70" : ""}>
            <form className="p-6 sm:p-8 flex flex-col gap-8" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-4">
                <SectionTitle title="A. Evaluasi Pengujian DRP" />
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <FormField label="Tanggal Pengujian" required>
                    <input type="date" value={meta.tanggal} onChange={(e) => setMetaField("tanggal", e.target.value)} className={inputCls} />
                  </FormField>
                  <FormField label="Waktu Mulai">
                    <input type="time" value={meta.mulai} onChange={(e) => setMetaField("mulai", e.target.value)} className={inputCls} />
                  </FormField>
                  <FormField label="Waktu Selesai">
                    <input type="time" value={meta.selesai} onChange={(e) => setMetaField("selesai", e.target.value)} className={inputCls} />
                  </FormField>
                  <FormField label="Tujuan Pengujian" required className="sm:col-span-2 md:col-span-3">
                    <textarea rows={2} value={meta.tujuan} onChange={(e) => setMetaField("tujuan", e.target.value)} placeholder="Tujuan pengujian DRP" className={areaCls} />
                  </FormField>
                  <FormField label="Cakupan Pengujian" required className="sm:col-span-2 md:col-span-3">
                    <textarea rows={2} value={meta.cakupan} onChange={(e) => setMetaField("cakupan", e.target.value)} placeholder="Cakupan pengujian" className={areaCls} />
                  </FormField>
                  <FormField label="Tipe Pengujian" required className="sm:col-span-2 md:col-span-3" hint="Metode atau tipe pengujian.">
                    <textarea rows={2} value={meta.tipe} onChange={(e) => setMetaField("tipe", e.target.value)} placeholder="Contoh: Simulasi (tabletop), failover teknis" className={areaCls} />
                  </FormField>
                  <FormField label="Asumsi Bencana" className="sm:col-span-2 md:col-span-3" hint="Detail asumsi bencana yang akan terjadi.">
                    <textarea rows={2} value={meta.asumsiBencana} onChange={(e) => setMetaField("asumsiBencana", e.target.value)} className={areaCls} />
                  </FormField>
                  <FormField label="Asumsi Ketersediaan Sumber Daya" className="sm:col-span-2 md:col-span-3" hint="Asumsi ketersediaan sumber daya dari sisi SDM maupun teknikal.">
                    <textarea rows={2} value={meta.asumsiSdm} onChange={(e) => setMetaField("asumsiSdm", e.target.value)} className={areaCls} />
                  </FormField>
                </div>
              </div>

              {divider}

              <EvaluasiWaktuSection
                waktu={waktu}
                onPatch={(i, p) => patch(setWaktu, i, p)}
                onDrop={(i) => drop(setWaktu, i)}
                onAdd={() => setWaktu((p) => [...p, emptyWaktu()])}
              />

              {divider}

              <EvaluasiProsesSection
                proses={proses}
                onPatch={(i, p) => patch(setProses, i, p)}
                onDrop={(i) => drop(setProses, i)}
                onAdd={() => setProses((p) => [...p, emptyProses()])}
              />

              {divider}

              <EvaluasiTimSection
                tim={tim}
                onPatch={(i, p) => patch(setTim, i, p)}
                onDrop={(i) => drop(setTim, i)}
                onAdd={() => setTim((p) => [...p, emptyTim()])}
              />

              {divider}

              <ChecklistBcpSection
                checklist={checklist}
                onToggle={(key, checked) => setChecklist((prev) => ({ ...prev, [key]: checked }))}
              />

              {divider}

              <PengesahanLampiranSection
                sign={sign}
                setSign={setSign}
                lampiran={meta.lampiran}
                setLampiran={(val) => setMetaField("lampiran", val)}
              />

              <FormActions
                onCancel={back}
                submitLabel={submitLabel}
                submitting={submitting}
                note="Periksa kembali data sebelum menyimpan laporan evaluasi DRP."
              />
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
