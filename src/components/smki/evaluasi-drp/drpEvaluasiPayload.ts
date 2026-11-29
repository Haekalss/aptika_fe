import {
  DrpChecklist,
  DrpEvaluasiPayload,
  DrpProses,
  DrpTim,
  DrpWaktu,
} from "@/services/smki/drpEvaluasiService";
import { DrpSignState } from "./DrpEvaluasiSections";
import { DrpMetaFields } from "./drpEvaluasiHelpers";

const nz = (v?: string | null) => (v ? v.trim() : "") || null;

const hasAnyValue = (vals: (string | null | undefined)[]) => vals.some((v) => Boolean(v));

export function validateAndBuildDrpPayload(
  meta: DrpMetaFields,
  waktu: DrpWaktu[],
  proses: DrpProses[],
  tim: DrpTim[],
  checklist: DrpChecklist,
  sign: DrpSignState
): { error?: string; payload?: DrpEvaluasiPayload } {
  const missingCore = [meta.tanggal, meta.tujuan.trim(), meta.cakupan.trim(), meta.tipe.trim()].some((v) => !v);
  if (missingCore) {
    return { error: "Tanggal, tujuan, cakupan, dan tipe pengujian wajib diisi." };
  }
  if (meta.mulai && meta.selesai && meta.selesai < meta.mulai) {
    return { error: "Waktu selesai tidak boleh sebelum waktu mulai." };
  }

  const w = waktu.filter((r) => hasAnyValue([r.sistem_ti, r.rto_ideal, r.pencapaian_rto, r.kendala]));
  const p = proses.filter((r) => hasAnyValue([r.proses, r.aktivitas, r.hasil_evaluasi, r.rekomendasi, r.pic]));
  const t = tim.filter((r) => hasAnyValue([r.peran, r.tanggung_jawab, r.evaluasi, r.rekomendasi]));

  if (w.some((r) => !r.sistem_ti.trim())) return { error: "Persyaratan Waktu: kolom Sistem TI wajib diisi." };
  if (p.some((r) => !r.proses.trim())) return { error: "Proses DRP: kolom Proses wajib diisi." };
  if (t.some((r) => !r.peran.trim())) return { error: "Team: kolom Peran wajib diisi." };

  const payload: DrpEvaluasiPayload = {
    tanggal_pengujian: meta.tanggal,
    waktu_mulai: nz(meta.mulai),
    waktu_selesai: nz(meta.selesai),
    tujuan: meta.tujuan.trim(),
    cakupan: meta.cakupan.trim(),
    tipe_pengujian: meta.tipe.trim(),
    asumsi_bencana: nz(meta.asumsiBencana),
    asumsi_sumber_daya: nz(meta.asumsiSdm),
    checklist,
    lampiran: nz(meta.lampiran),
    dibuat_oleh_nama: nz(sign.dibuatNama),
    dibuat_oleh_nip: nz(sign.dibuatNip),
    dibuat_oleh_tanggal: nz(sign.dibuatTgl),
    diperiksa_oleh_nama: nz(sign.diperiksaNama),
    diperiksa_oleh_nip: nz(sign.diperiksaNip),
    diperiksa_oleh_tanggal: nz(sign.diperiksaTgl),
    disetujui_oleh_nama: nz(sign.disetujuiNama),
    disetujui_oleh_nip: nz(sign.disetujuiNip),
    disetujui_oleh_tanggal: nz(sign.disetujuiTgl),
    waktu: w.map((r) => ({ sistem_ti: r.sistem_ti.trim(), rto_ideal: nz(r.rto_ideal), pencapaian_rto: nz(r.pencapaian_rto), kendala: nz(r.kendala) })),
    proses: p.map((r) => ({ proses: r.proses.trim(), aktivitas: nz(r.aktivitas), hasil_evaluasi: nz(r.hasil_evaluasi), rekomendasi: nz(r.rekomendasi), pic: nz(r.pic) })),
    tim: t.map((r) => ({ peran: r.peran.trim(), tanggung_jawab: nz(r.tanggung_jawab), evaluasi: nz(r.evaluasi), rekomendasi: nz(r.rekomendasi) })),
  };

  return { payload };
}
