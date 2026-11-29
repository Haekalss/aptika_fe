"use client";

import React, { useEffect, useId, useRef } from "react";
import { X, CheckCircle2, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import {
  SmkiFr002KategoriItem, SmkiFr002AnnexItem, SmkiFr002RisikoItem, SmkiFr002PegawaiOption,
} from "@/services/api";
import { RiskRegisterStep1, RiskRegisterStep2 } from "./RiskRegisterStep12";
import { RiskRegisterStep3, RiskRegisterStep4 } from "./RiskRegisterStep34";
import { useRiskRegisterModal } from "./useRiskRegisterModal";

interface RiskRegisterModalProps {
  onClose: () => void;
  kategoris: SmkiFr002KategoriItem[];
  annexes: SmkiFr002AnnexItem[];
  pegawais?: SmkiFr002PegawaiOption[];
  editItem?: SmkiFr002RisikoItem | null;
  onSuccess: () => void;
}

export default function RiskRegisterModal({
  onClose,
  kategoris,
  annexes,
  pegawais = [],
  editItem,
  onSuccess,
}: RiskRegisterModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  const closeDialog = () => {
    dialog.current?.close();
    onClose();
  };

  const {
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
    inherent, current, residual, handleSubmit,
  } = useRiskRegisterModal({ annexes, editItem, onSuccess, closeDialog });

  const stepsHeader = [
    { num: 1, label: "Identifikasi Aset" },
    { num: 2, label: "Inherent Risk" },
    { num: 3, label: "Existing Control" },
    { num: 4, label: "Treatment & Residual" },
  ];

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-busy={loading}
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) closeDialog();
      }}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
    >
      {/* Header Modal */}
      <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50 dark:bg-slate-800/40">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full">
              RECORD BARU • FORMULIR RESMI
            </span>
            <h2 id={titleId} className="text-lg font-bold text-slate-900 dark:text-white mt-1">
              {editItem ? "Edit Data Risiko FR-002" : "Tambah Data Risiko FR-002"}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            disabled={loading}
            aria-label="Tutup formulir risiko"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stepper Wizard Indicator */}
        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/60">
          {stepsHeader.map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              disabled={loading}
              className={`flex items-center gap-2 pb-2 text-left border-b-2 transition ${
                step === s.num
                  ? "border-emerald-600 text-emerald-700 dark:text-emerald-400 font-bold"
                  : step > s.num
                  ? "border-emerald-300 text-slate-600 dark:text-slate-400 font-medium"
                  : "border-transparent text-slate-400 dark:text-slate-500 font-medium"
              }`}
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                  step === s.num
                    ? "bg-emerald-600 text-white"
                    : step > s.num
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50"
                    : "bg-slate-100 text-slate-400 dark:bg-slate-800"
                }`}
              >
                {s.num}
              </div>
              <span className="text-xs truncate hidden sm:inline">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Modal Body */}
      <fieldset disabled={loading} className="p-6">
        {step === 1 && (
          <RiskRegisterStep1
            kategoris={kategoris}
            kodeKategori={kodeKategori}
            setKodeKategori={setKodeKategori}
            namaAsetProses={namaAsetProses}
            setNamaAsetProses={setNamaAsetProses}
            kerawanan={kerawanan}
            setKerawanan={setKerawanan}
            ancaman={ancaman}
            setAncaman={setAncaman}
            ciaC={ciaC}
            setCiaC={setCiaC}
            ciaI={ciaI}
            setCiaI={setCiaI}
            ciaA={ciaA}
            setCiaA={setCiaA}
            uraianDampak={uraianDampak}
            setUraianDampak={setUraianDampak}
          />
        )}

        {step === 2 && (
          <RiskRegisterStep2
            inherentL={inherentL}
            setInherentL={setInherentL}
            inherentI={inherentI}
            setInherentI={setInherentI}
            inherent={inherent}
          />
        )}

        {step === 3 && (
          <RiskRegisterStep3
            existingControl={existingControl}
            setExistingControl={setExistingControl}
            referensiDokumen={referensiDokumen}
            setReferensiDokumen={setReferensiDokumen}
            kodeAnnex={kodeAnnex}
            onAnnexChange={handleAnnexChange}
            annexes={annexes}
            currentL={currentL}
            setCurrentL={setCurrentL}
            currentI={currentI}
            setCurrentI={setCurrentI}
            current={current}
          />
        )}

        {step === 4 && (
          <RiskRegisterStep4
            pegawais={pegawais}
            opsiTreatment={opsiTreatment}
            setOpsiTreatment={setOpsiTreatment}
            uraianRtp={uraianRtp}
            setUraianRtp={setUraianRtp}
            targetSelesai={targetSelesai}
            setTargetSelesai={setTargetSelesai}
            pic={pic}
            setPic={setPic}
            prioritas={prioritas}
            setPrioritas={setPrioritas}
            ownership={ownership}
            setOwnership={setOwnership}
            statusMonitoring={statusMonitoring}
            setStatusMonitoring={setStatusMonitoring}
            keterangan={keterangan}
            setKeterangan={setKeterangan}
            residualL={residualL}
            setResidualL={setResidualL}
            residualI={residualI}
            setResidualI={setResidualI}
            residual={residual}
          />
        )}
      </fieldset>

      {/* Modal Footer Controls */}
      <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Langkah {step} dari 4
        </span>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={closeDialog}
            disabled={loading}
            className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Batal
          </button>

          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Sebelumnya
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 text-xs font-semibold shadow-sm transition"
            >
              Lanjutkan
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-2 text-xs font-bold shadow-md transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Simpan Data Risiko
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
