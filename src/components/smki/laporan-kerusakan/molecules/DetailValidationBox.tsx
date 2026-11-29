import { ShieldCheck, CheckCircle } from "lucide-react";

interface DetailValidationBoxProps {
  catatanValidasi: string;
  onCatatanChange: (val: string) => void;
  onValidate: (valid: boolean, catatan: string) => void;
}

export function DetailValidationBox({
  catatanValidasi,
  onCatatanChange,
  onValidate,
}: DetailValidationBoxProps) {
  return (
    <div className="p-5 rounded-2xl border border-emerald-300 bg-emerald-50/40 space-y-3">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-emerald-800" />
        <h4 className="text-sm font-bold text-emerald-950">
          Validasi Hasil Perbaikan (Supervisor Data Center)
        </h4>
      </div>
      <p className="text-xs text-emerald-800 leading-relaxed">
        Pemeriksaan terhadap hasil pekerjaan teknisi. Jika valid, laporan akan disahkan berstatus{" "}
        <strong>Closed</strong>. Jika perbaikan belum memadai, laporan dikembalikan ke teknisi
        untuk perbaikan lanjutan.
      </p>
      <textarea
        rows={2}
        placeholder="Catatan validasi perbaikan..."
        value={catatanValidasi}
        onChange={(e) => onCatatanChange(e.target.value)}
        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 bg-white"
      />
      <div className="flex items-center justify-end gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => onValidate(false, catatanValidasi)}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition"
        >
          Tolak (Perlu Perbaikan Ulang)
        </button>
        <button
          type="button"
          onClick={() => onValidate(true, catatanValidasi)}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#065f46] hover:bg-[#047857] shadow-sm transition flex items-center gap-1.5"
        >
          <CheckCircle className="w-4 h-4" />
          Approval Sesuai (Closed)
        </button>
      </div>
    </div>
  );
}
