import Button from "@/components/ui/Button";
import type { Fr021Step } from "../constants";
import IdentitasDokumenSection from "./IdentitasDokumenSection";
import IdentifikasiSection from "./IdentifikasiSection";
import PenilaianSection from "./PenilaianSection";
import HasilSection from "./HasilSection";
import PengajuanSection from "./PengajuanSection";

interface WizardStepContentProps {
  step: Fr021Step;
  master?: any;
  masterLoading: boolean;
  detail?: any;
  form: any;
  errors: Record<string, string[]>;
  isLocked: boolean;
  isRevisi: boolean;
  canUpdate: boolean;
  busy: boolean;
  hitungBusy: boolean;
  ajukanBusy: boolean;
  pengajuanMode: "ajukan" | "lihat";
  onChange: (patch: any) => void;
  onSaveIdentifikasi: () => void;
  onHitung: () => void;
  onAjukan: () => void;
  onGoToPenilaian: () => void;
}

export default function WizardStepContent({
  step,
  master,
  masterLoading,
  detail,
  form,
  errors,
  isLocked,
  isRevisi,
  canUpdate,
  busy,
  hitungBusy,
  ajukanBusy,
  pengajuanMode,
  onChange,
  onSaveIdentifikasi,
  onHitung,
  onAjukan,
  onGoToPenilaian,
}: WizardStepContentProps) {
  if (masterLoading && step === "identifikasi") {
    return <p className="py-6 text-center text-sm text-slate-500">Memuat data master...</p>;
  }

  if (step === "identifikasi" && master) {
    return (
      <div className="space-y-4">
        <IdentitasDokumenSection
          form={form}
          master={master}
          errors={errors}
          onChange={onChange}
          disabled={isLocked || isRevisi || !canUpdate}
        />

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="font-bold text-slate-800 dark:text-slate-100">Identifikasi Evaluasi</h2>
          {isRevisi && (
            <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
              Mode revisi: identifikasi terkunci, hanya penilaian yang dapat diubah.
            </div>
          )}
          <IdentifikasiSection
            form={form}
            master={master}
            errors={errors}
            onChange={onChange}
            disabled={isLocked || isRevisi || !canUpdate}
          />
        </section>

        {!isLocked && !isRevisi && canUpdate && (
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" onClick={onSaveIdentifikasi} disabled={busy}>
              {busy ? "Menyimpan..." : "Simpan & Lanjutkan"}
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (step === "penilaian") {
    if (!master) {
      return <p className="py-6 text-center text-sm text-slate-500">Memuat data master...</p>;
    }
    return (
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="font-bold text-slate-800 dark:text-slate-100">Penilaian Kriteria</h2>
        {isRevisi && (
          <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
            Mode revisi: identifikasi terkunci, hanya penilaian yang dapat diubah.
          </div>
        )}
        <PenilaianSection
          form={form}
          master={master}
          errors={errors}
          onChange={onChange}
          disabled={isLocked || !canUpdate}
          onHitung={onHitung}
          hitungBusy={hitungBusy}
        />
      </section>
    );
  }

  if (step === "hasil") {
    if (!master) {
      return <p className="py-6 text-center text-sm text-slate-500">Memuat data master...</p>;
    }
    return (
      <div className="space-y-4">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="font-bold text-slate-800 dark:text-slate-100">Hasil Evaluasi</h2>
          <HasilSection record={detail ?? null} master={master} />
        </section>
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="font-bold text-slate-800 dark:text-slate-100">Pengajuan</h2>
          <PengajuanSection
            record={detail ?? null}
            form={form}
            onChange={onChange}
            onAjukan={onAjukan}
            ajukanBusy={ajukanBusy}
            disabled={isLocked}
            onKembali={onGoToPenilaian}
            mode={pengajuanMode}
          />
        </section>
      </div>
    );
  }

  if (step === "tinjauan") {
    return (
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <p className="text-sm text-slate-500">
          Step 4 (Tinjauan Atasan) ditangani pada halaman tinjauan Atasan.
        </p>
      </section>
    );
  }

  return null;
}
