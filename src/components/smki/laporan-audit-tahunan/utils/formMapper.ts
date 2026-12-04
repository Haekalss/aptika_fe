import { FileText, Users, Target, ListChecks, CalendarDays, UserCheck } from "lucide-react";
import { LaporanAuditTahunanData } from "@/services/api";
import { FormLaporanTahunanState } from "../types";
import { StepItem } from "../organisms/FormStepper";

export const AUDIT_TAHUNAN_STEPS: StepItem[] = [
  { id: 1, title: "Informasi audit", icon: FileText },
  { id: 2, title: "Tim auditor", icon: Users },
  { id: 3, title: "Objek audit", icon: Target },
  { id: 4, title: "Klausul", icon: ListChecks },
  { id: 5, title: "Jadwal audit", icon: CalendarDays },
  { id: 6, title: "Penyusun & pengesah", icon: UserCheck },
];

export const AUDIT_TAHUNAN_MONTHS = [
  { idx: 1, name: "Jan" }, { idx: 2, name: "Feb" }, { idx: 3, name: "Mar" },
  { idx: 4, name: "Apr" }, { idx: 5, name: "Mei" }, { idx: 6, name: "Jun" },
  { idx: 7, name: "Jul" }, { idx: 8, name: "Agt" }, { idx: 9, name: "Sep" },
  { idx: 10, name: "Okt" }, { idx: 11, name: "Nov" }, { idx: 12, name: "Des" },
];

export const DEFAULT_KLAUSUL_OPTIONS = [
  "Klausul 4 (Konteks Organisasi)",
  "Klausul 5 (Kepemimpinan)",
  "Klausul 6 (Perencanaan)",
  "Klausul 7 (Dukungan)",
  "Klausul 8 (Operasional)",
  "Klausul 9 (Evaluasi Kinerja)",
  "Klausul 10 (Peningkatan)",
  "Annex A.5 (Pengendalian Organisasi)",
  "Annex A.6 (Pengendalian Orang)",
  "Annex A.7 (Pengendalian Fisik)",
  "Annex A.8 (Pengendalian Teknologi)",
];

export function mapDetailToFormData(d: any): FormLaporanTahunanState {
  const timList = d.tim_auditor || d.timAuditor || [];
  const lead = timList.find((t: any) => t.peran === "Lead Auditor");
  const otherAuditors = timList
    .filter((t: any) => t.peran !== "Lead Auditor")
    .map((t: any, idx: number) => ({
      id: t.id || idx + 1,
      nama: t.nama_auditor,
      unit: t.unit_kerja,
      peran: t.peran,
    }));

  const objekList = d.objek_audit || d.objekAudit || [];
  const parsedObjek = objekList.map((oa: any) => ({
    kode: oa.kode_objek,
    nama: oa.objek_audit,
    lingkup: oa.ruang_lingkup,
    unit: oa.unit_kerja,
    klausul: (oa.klausul || []).map((k: any) => k.klausul_annex || k),
    jadwal: (oa.jadwal || []).map((j: any) => (typeof j === "number" ? j : j.bulan)),
  }));

  return {
    id: d.id,
    tahun_smki: d.tahun_smki?.toString() || new Date().getFullYear().toString(),
    no_dokumen: d.no_dokumen || "",
    no_revisi: d.no_revisi || "1.0",
    tanggal_berlaku: d.tanggal_berlaku || "",
    kriteria_audit: d.kriteria_audit || "",
    tujuan: d.tujuan || "",
    status: d.status || "Draft",
    lead_auditor: lead ? lead.nama_auditor : "",
    unit_lead: lead ? lead.unit_kerja : "Tim Audit Internal SMKI",
    auditors: otherAuditors,
    objek_audit: parsedObjek,
    disusun_oleh: d.disusun_oleh || "",
    jabatan_penyusun: d.jabatan_penyusun || "",
    disahkan_oleh: d.disahkan_oleh || "",
    jabatan_pengesah: d.jabatan_pengesah || "",
  };
}

export function buildLaporanPayload(
  formData: FormLaporanTahunanState,
  overrideStatus?: string
): LaporanAuditTahunanData {
  const timAuditor = [];
  if (formData.lead_auditor.trim()) {
    timAuditor.push({
      nama_auditor: formData.lead_auditor.trim(),
      unit_kerja: formData.unit_lead.trim() || "-",
      peran: "Lead Auditor",
    });
  }
  for (const aud of formData.auditors) {
    if (aud.nama.trim()) {
      timAuditor.push({
        nama_auditor: aud.nama.trim(),
        unit_kerja: aud.unit.trim() || "-",
        peran: aud.peran || "Auditor",
      });
    }
  }

  const objekAudit = formData.objek_audit.map((oa) => ({
    kode_objek: oa.kode,
    objek_audit: oa.nama,
    ruang_lingkup: oa.lingkup,
    unit_kerja: oa.unit,
    klausul: oa.klausul.map((k) => ({
      klausul_annex: k,
      uraian_klausul: k,
    })),
    jadwal: oa.jadwal.map((m) => ({
      bulan: m,
    })),
  }));

  return {
    id: formData.id,
    tahun_smki: parseInt(formData.tahun_smki, 10) || new Date().getFullYear(),
    no_dokumen: formData.no_dokumen,
    no_revisi: formData.no_revisi,
    tanggal_berlaku: formData.tanggal_berlaku,
    kriteria_audit: formData.kriteria_audit,
    tujuan: formData.tujuan,
    disusun_oleh: formData.disusun_oleh,
    jabatan_penyusun: formData.jabatan_penyusun,
    disahkan_oleh: formData.disahkan_oleh,
    jabatan_pengesah: formData.jabatan_pengesah,
    status: overrideStatus || formData.status || "Draft",
    tim_auditor: timAuditor,
    objek_audit: objekAudit,
  };
}
