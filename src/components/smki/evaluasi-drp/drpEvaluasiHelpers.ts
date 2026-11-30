import {
  CHECKLIST_KEYS,
  DrpChecklist,
  DrpEvaluasi,
  DrpEvaluasiPayload,
  DrpProses,
  DrpTim,
  DrpWaktu,
} from "@/services/smki/drpEvaluasiService";
import { DrpSignState } from "./DrpEvaluasiSections";

export type DrpEvaluasiDetail = DrpEvaluasi;

export const emptyWaktu = (): DrpWaktu => ({ sistem_ti: "", rto_ideal: "", pencapaian_rto: "", kendala: "" });
export const emptyProses = (): DrpProses => ({ proses: "", aktivitas: "", hasil_evaluasi: "", rekomendasi: "", pic: "" });
export const emptyTim = (): DrpTim => ({ peran: "", tanggung_jawab: "", evaluasi: "", rekomendasi: "" });
export const emptyChecklist = (): DrpChecklist => Object.fromEntries(CHECKLIST_KEYS.map((k) => [k, false]));
export const emptySign = (): DrpSignState => ({
  dibuatNama: "", dibuatNip: "", dibuatTgl: "",
  diperiksaNama: "", diperiksaNip: "", diperiksaTgl: "",
  disetujuiNama: "", disetujuiNip: "", disetujuiTgl: "",
});

const str = (v?: string | null) => v || "";
const nz = (v?: string | null) => str(v).trim() || null;

export interface DrpMetaFields {
  tanggal: string;
  mulai: string;
  selesai: string;
  tujuan: string;
  cakupan: string;
  tipe: string;
  asumsiBencana: string;
  asumsiSdm: string;
  lampiran: string;
}

export function emptyMeta(): DrpMetaFields {
  return {
    tanggal: "", mulai: "", selesai: "", tujuan: "", cakupan: "",
    tipe: "", asumsiBencana: "", asumsiSdm: "", lampiran: "",
  };
}

export function normalizeMetaFromDetail(d: DrpEvaluasiDetail): DrpMetaFields {
  return {
    tanggal: str(d.tanggal_pengujian),
    mulai: str(d.waktu_mulai).slice(0, 5),
    selesai: str(d.waktu_selesai).slice(0, 5),
    tujuan: str(d.tujuan),
    cakupan: str(d.cakupan),
    tipe: str(d.tipe_pengujian),
    asumsiBencana: str(d.asumsi_bencana),
    asumsiSdm: str(d.asumsi_sumber_daya),
    lampiran: str(d.lampiran),
  };
}

export function normalizeSignFromDetail(d: DrpEvaluasiDetail): DrpSignState {
  return {
    dibuatNama: str(d.dibuat_oleh_nama), dibuatNip: str(d.dibuat_oleh_nip), dibuatTgl: str(d.dibuat_oleh_tanggal),
    diperiksaNama: str(d.diperiksa_oleh_nama), diperiksaNip: str(d.diperiksa_oleh_nip), diperiksaTgl: str(d.diperiksa_oleh_tanggal),
    disetujuiNama: str(d.disetujui_oleh_nama), disetujuiNip: str(d.disetujui_oleh_nip), disetujuiTgl: str(d.disetujui_oleh_tanggal),
  };
}

export function normalizeRowsFromDetail(d: DrpEvaluasiDetail) {
  const waktu = d.waktu?.length
    ? d.waktu.map((r: DrpWaktu) => ({ ...r, rto_ideal: str(r.rto_ideal), pencapaian_rto: str(r.pencapaian_rto), kendala: str(r.kendala) }))
    : [emptyWaktu()];
  const proses = d.proses?.length
    ? d.proses.map((r: DrpProses) => ({ ...r, aktivitas: str(r.aktivitas), hasil_evaluasi: str(r.hasil_evaluasi), rekomendasi: str(r.rekomendasi), pic: str(r.pic) }))
    : [emptyProses()];
  const tim = d.tim?.length
    ? d.tim.map((r: DrpTim) => ({ ...r, tanggung_jawab: str(r.tanggung_jawab), evaluasi: str(r.evaluasi), rekomendasi: str(r.rekomendasi) }))
    : [emptyTim()];
  return { waktu, proses, tim };
}
