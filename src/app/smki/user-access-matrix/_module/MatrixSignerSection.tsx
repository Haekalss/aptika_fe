import { FileSignature } from "lucide-react";
import type { Errors, MatrixInput } from "./model";
import type { MasterOption, Masters } from "./useMasters";
import { Section, control } from "./ui";

interface MatrixSignerSectionProps {
  input: MatrixInput;
  errors: Errors;
  masters: Masters | null;
  onUpdateField: (key: "city" | "documentDate", value: string) => void;
  onChooseSigner: (key: "preparedById" | "approvedById", option: MasterOption | undefined) => void;
}

export default function MatrixSignerSection({
  input,
  errors,
  masters,
  onUpdateField,
  onChooseSigner,
}: MatrixSignerSectionProps) {
  const renderSignerSelect = (
    id: string,
    value: string,
    currentName: string,
    error: string | undefined,
    onPick: (option: MasterOption | undefined) => void,
  ) => (
    <select
      id={id}
      value={value}
      onChange={(event) => onPick(masters?.employees.find((item) => item.id === event.target.value))}
      className={control}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <option value="">— Pilih dari Master Pegawai —</option>
      {value && !masters?.employees.some((item) => item.id === value) && (
        <option value={value}>{currentName || "Referensi lama tidak tersedia"}</option>
      )}
      {masters?.employees.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}{item.nip ? ` · ${item.nip}` : ""}
        </option>
      ))}
    </select>
  );

  return (
    <Section
      number="05"
      title="Penanda Tangan"
      description="Pilih penulis dan pihak yang mengetahui untuk kotak spesimen TTE pada dokumen."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="matrix-city" className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1.5">
            Tempat <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <input
            id="matrix-city"
            type="text"
            value={input.city}
            onChange={(e) => onUpdateField("city", e.target.value)}
            className={control}
            aria-invalid={!!errors.city}
          />
          {errors.city && <p id="matrix-city-error" role="alert" className="text-red-600 text-[11px] mt-1">{errors.city}</p>}
        </div>
        <div>
          <label htmlFor="matrix-documentDate" className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1.5">
            Tanggal Dokumen <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <input
            id="matrix-documentDate"
            type="date"
            value={input.documentDate}
            onChange={(e) => onUpdateField("documentDate", e.target.value)}
            className={control}
            aria-invalid={!!errors.documentDate}
          />
          {errors.documentDate && <p id="matrix-documentDate-error" role="alert" className="text-red-600 text-[11px] mt-1">{errors.documentDate}</p>}
        </div>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
            <FileSignature size={16} />
          </span>
          <h3 className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
            Penanda Tangan &amp; Spesimen TTE
          </h3>
        </div>
        <p className="max-w-md text-[10px] text-slate-400 sm:text-right">
          Pilih dari master pegawai. Identitas penanda tangan akan tercantum di dalam kotak spesimen TTE pada dokumen.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        <div>
          <label htmlFor="matrix-preparedById" className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1.5">
            1. Dibuat Oleh <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          {renderSignerSelect("matrix-preparedById", input.preparedById, input.preparedBy, errors.preparedById, (opt) => onChooseSigner("preparedById", opt))}
          {errors.preparedById && <p id="matrix-preparedById-error" role="alert" className="text-red-600 text-[11px] mt-1">{errors.preparedById}</p>}
          {input.preparedByNip && <p className="mt-1 text-[10px] text-slate-400">NIP: {input.preparedByNip}</p>}
        </div>
        <div>
          <label htmlFor="matrix-approvedById" className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1.5">
            2. Mengetahui <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          {renderSignerSelect("matrix-approvedById", input.approvedById, input.approvedBy, errors.approvedById, (opt) => onChooseSigner("approvedById", opt))}
          {errors.approvedById && <p id="matrix-approvedById-error" role="alert" className="text-red-600 text-[11px] mt-1">{errors.approvedById}</p>}
          {input.approvedByNip && <p className="mt-1 text-[10px] text-slate-400">NIP: {input.approvedByNip}</p>}
        </div>
      </div>
    </Section>
  );
}
