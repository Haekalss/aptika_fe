import { FormLaporanTahunanState } from "../types";
import { Step1Informasi } from "./steps/Step1Informasi";
import { Step2TimAuditor } from "./steps/Step2TimAuditor";
import { Step3ObjekAudit } from "./steps/Step3ObjekAudit";
import { Step4Klausul } from "./steps/Step4Klausul";
import { Step5Jadwal } from "./steps/Step5Jadwal";
import { Step6Pengesah } from "./steps/Step6Pengesah";

interface StepContentProps {
  currentStep: number;
  formData: FormLaporanTahunanState;
  onChange: (updated: Partial<FormLaporanTahunanState>) => void;
  masterAuditors: any[];
  masterBidang: any[];
  masterPegawai: any[];
  klausulOptions: string[];
  months: { idx: number; name: string }[];
}

export function StepContent({
  currentStep,
  formData,
  onChange,
  masterAuditors,
  masterBidang,
  masterPegawai,
  klausulOptions,
  months,
}: StepContentProps) {
  switch (currentStep) {
    case 1:
      return <Step1Informasi formData={formData} onChange={onChange} />;
    case 2:
      return (
        <Step2TimAuditor
          formData={formData}
          onChange={onChange}
          masterAuditors={masterAuditors}
          masterPegawai={masterPegawai}
        />
      );
    case 3:
      return (
        <Step3ObjekAudit
          formData={formData}
          onChange={onChange}
          masterBidang={masterBidang}
        />
      );
    case 4:
      return (
        <Step4Klausul
          formData={formData}
          onChange={onChange}
          klausulOptions={klausulOptions}
        />
      );
    case 5:
      return <Step5Jadwal formData={formData} onChange={onChange} months={months} />;
    case 6:
      return (
        <Step6Pengesah
          formData={formData}
          onChange={onChange}
          masterPegawai={masterPegawai}
        />
      );
    default:
      return null;
  }
}
