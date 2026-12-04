import { useState } from "react";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import {
  SmkiFr002AnnexItem,
  SmkiFr002RisikoItem,
  createSmkiRiskRegister,
  updateSmkiRiskRegister,
} from "@/services/api";

export function calcRisk(l: number, i: number) {
  const score = l * i;
  let label = "Rendah";
  let color = "bg-emerald-600 text-white";
  let status = "Dapat Diterima";

  if (score >= 25) {
    label = "Ekstrim";
    color = "bg-rose-700 text-white";
    status = "Kontrol/Transfer/Void";
  } else if (score >= 16) {
    label = "Sangat Tinggi";
    color = "bg-red-600 text-white";
    status = "Kontrol/Transfer/Void";
  } else if (score >= 12) {
    label = "Tinggi";
    color = "bg-orange-500 text-white";
    status = "Kontrol/Transfer/Void";
  } else if (score >= 5) {
    label = "Menengah";
    color = "bg-amber-500 text-white";
    status = "Kontrol/Transfer/Void";
  }

  return { score, label, color, status };
}

export function useRiskRegisterModal({
  annexes,
  editItem,
  onSuccess,
  closeDialog,
}: {
  annexes: SmkiFr002AnnexItem[];
  editItem?: SmkiFr002RisikoItem | null;
  onSuccess: () => void;
  closeDialog: () => void;
}) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [kodeKategori, setKodeKategori] = useState(editItem?.kode_kategori || "A");
  const [namaAsetProses, setNamaAsetProses] = useState(editItem?.nama_aset_proses || "");
  const [kerawanan, setKerawanan] = useState(editItem?.kerawanan_vulnerability || "");
  const [ancaman, setAncaman] = useState(editItem?.ancaman_threat || "");
  const cia = editItem ? (editItem.kategori_cia ?? "").toUpperCase() : "CIA";
  const [ciaC, setCiaC] = useState(cia.includes("C"));
  const [ciaI, setCiaI] = useState(cia.includes("I"));
  const [ciaA, setCiaA] = useState(cia.includes("A"));
  const [uraianDampak, setUraianDampak] = useState(editItem?.uraian_dampak || "");

  const [inherentL, setInherentL] = useState(editItem?.inherent_likelihood || 1);
  const [inherentI, setInherentI] = useState(editItem?.inherent_impact || 1);

  const [existingControl, setExistingControl] = useState(editItem?.existing_control || "");
  const [referensiDokumen, setReferensiDokumen] = useState(editItem?.referensi_dokumen || "");
  const [kodeAnnex, setKodeAnnex] = useState(editItem?.kode_annex || "");
  const [kontrolAnnexIso, setKontrolAnnexIso] = useState(editItem?.kontrol_annex_iso || "");
  const [currentL, setCurrentL] = useState(editItem?.current_likelihood || 1);
  const [currentI, setCurrentI] = useState(editItem?.current_impact || 1);

  const treatment = editItem?.treatment_plan;
  const [opsiTreatment, setOpsiTreatment] = useState(treatment?.opsi_penanggulangan || "");
  const [uraianRtp, setUraianRtp] = useState(treatment?.uraian_rencana || "");
  const [targetSelesai, setTargetSelesai] = useState(treatment?.target_selesai?.slice(0, 10) || "");
  const [pic, setPic] = useState(treatment?.pic_penanggung_jawab || "");
  const [prioritas, setPrioritas] = useState(treatment?.prioritas || "Menengah");
  const [ownership, setOwnership] = useState(treatment?.ownership || "Bidang Aplikasi Informatika");
  const [statusMonitoring, setStatusMonitoring] = useState<"Open" | "On Progress" | "Closed">(
    treatment?.status_monitoring || "Open",
  );
  const [keterangan, setKeterangan] = useState(treatment?.keterangan || "");
  const [residualL, setResidualL] = useState(editItem?.residual_likelihood || 1);
  const [residualI, setResidualI] = useState(editItem?.residual_impact || 1);

  const handleAnnexChange = (annexCode: string) => {
    setKodeAnnex(annexCode);
    const found = annexes.find((a) => a.kode_annex === annexCode);
    setKontrolAnnexIso(found?.nama_kontrol_iso || "");
  };

  const handleSubmit = async () => {
    if (loading) return;
    if (!namaAsetProses.trim()) {
      toast.error("Nama Aset / Proses / Layanan wajib diisi!");
      setStep(1);
      return;
    }

    const ciaArr = [ciaC && "C", ciaI && "I", ciaA && "A"].filter(Boolean) as string[];
    const payload = {
      kode_kategori: kodeKategori,
      nama_aset_proses: namaAsetProses,
      kerawanan_vulnerability: kerawanan,
      ancaman_threat: ancaman,
      kategori_cia: ciaArr.join(", "),
      uraian_dampak: uraianDampak,
      inherent_likelihood: inherentL,
      inherent_impact: inherentI,
      existing_control: existingControl,
      referensi_dokumen: referensiDokumen,
      kode_annex: kodeAnnex,
      kontrol_annex_iso: kontrolAnnexIso || kodeAnnex,
      current_likelihood: currentL,
      current_impact: currentI,
      residual_likelihood: residualL,
      residual_impact: residualI,
      opsi_penanggulangan: opsiTreatment,
      uraian_rencana: uraianRtp,
      target_selesai: targetSelesai || null,
      pic_penanggung_jawab: pic,
      prioritas,
      ownership,
      status_monitoring: statusMonitoring,
      keterangan: keterangan || null,
    };

    setLoading(true);
    try {
      if (editItem) {
        const res = await updateSmkiRiskRegister(editItem.id, { ...payload, lock_version: editItem.lock_version });
        if (!res.success) throw new Error();
        toast.success("Data risiko FR-002 berhasil diperbarui!");
      } else {
        const res = await createSmkiRiskRegister(payload);
        if (!res.success) throw new Error();
        toast.success("Data risiko FR-002 berhasil ditambahkan!");
      }
      onSuccess();
      closeDialog();
    } catch (error) {
      toast.error(
        isAxiosError(error) && error.response?.status === 409
          ? "Data risiko sudah diubah. Salin perubahan Anda, lalu muat ulang halaman sebelum mengedit lagi."
          : "Gagal menyimpan data risiko.",
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    step, setStep, loading,
    kodeKategori, setKodeKategori, namaAsetProses, setNamaAsetProses,
    kerawanan, setKerawanan, ancaman, setAncaman,
    ciaC, setCiaC, ciaI, setCiaI, ciaA, setCiaA,
    uraianDampak, setUraianDampak,
    inherentL, setInherentL, inherentI, setInherentI,
    existingControl, setExistingControl, referensiDokumen, setReferensiDokumen,
    kodeAnnex, handleAnnexChange,
    currentL, setCurrentL, currentI, setCurrentI,
    opsiTreatment, setOpsiTreatment, uraianRtp, setUraianRtp,
    targetSelesai, setTargetSelesai, pic, setPic,
    prioritas, setPrioritas, ownership, setOwnership,
    statusMonitoring, setStatusMonitoring, keterangan, setKeterangan,
    residualL, setResidualL, residualI, setResidualI,
    inherent: calcRisk(inherentL, inherentI),
    current: calcRisk(currentL, currentI),
    residual: calcRisk(residualL, residualI),
    handleSubmit,
  };
}
