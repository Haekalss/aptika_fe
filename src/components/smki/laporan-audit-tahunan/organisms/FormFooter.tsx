import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { StepItem } from "./FormStepper";

interface FormFooterProps {
  currentStep: number;
  steps: StepItem[];
  isSaving: boolean;
  onPrev: () => void;
  onNext: () => void;
  onCancel: () => void;
}

export function FormFooter({
  currentStep,
  steps,
  isSaving,
  onPrev,
  onNext,
  onCancel,
}: FormFooterProps) {
  return (
    <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
      {currentStep > 1 ? (
        <button
          onClick={onPrev}
          type="button"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-sm transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>
      ) : (
        <button
          onClick={onCancel}
          type="button"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-slate-500 hover:text-slate-700 font-semibold text-sm transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali ke daftar</span>
        </button>
      )}

      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-400 hidden sm:inline">
          Berikutnya:{" "}
          <span className="font-semibold text-slate-600">
            {steps[currentStep]?.title || "Selesai"}
          </span>
        </span>
        <button
          onClick={onNext}
          disabled={isSaving}
          type="button"
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white font-semibold text-sm shadow-sm transition-all"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
          ) : (
            <span>{currentStep === 6 ? "Simpan formulir" : "Lanjut"}</span>
          )}
          {currentStep < 6 && <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
