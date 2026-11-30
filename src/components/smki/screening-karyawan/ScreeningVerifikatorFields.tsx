import React from "react";

interface ScreeningVerifikatorFieldsProps {
  namaVerifikator: string;
  onNamaChange: (val: string) => void;
  nipVerifikator: string;
  onNipChange: (val: string) => void;
  ditandatanganiDi: string;
  onDitandatanganiDiChange: (val: string) => void;
  tanggalTtd: string;
  onTanggalTtdChange: (val: string) => void;
  showLabels?: boolean;
}

export default function ScreeningVerifikatorFields({
  namaVerifikator,
  onNamaChange,
  nipVerifikator,
  onNipChange,
  ditandatanganiDi,
  onDitandatanganiDiChange,
  tanggalTtd,
  onTanggalTtdChange,
  showLabels = true,
}: ScreeningVerifikatorFieldsProps) {
  const inputCls =
    "w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        {showLabels && (
          <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            Nama Verifikator
          </label>
        )}
        <input
          type="text"
          placeholder="Nama petugas verifikator..."
          value={namaVerifikator}
          onChange={(e) => onNamaChange(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        {showLabels && (
          <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            NIP Verifikator
          </label>
        )}
        <input
          type="text"
          placeholder="NIP (untuk spesimen TTE)"
          value={nipVerifikator}
          onChange={(e) => onNipChange(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        {showLabels && (
          <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            Ditandatangani di
          </label>
        )}
        <input
          type="text"
          placeholder="Bandung"
          value={ditandatanganiDi}
          onChange={(e) => onDitandatanganiDiChange(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        {showLabels && (
          <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            Tanggal Tanda Tangan
          </label>
        )}
        <input
          type="date"
          value={tanggalTtd}
          onChange={(e) => onTanggalTtdChange(e.target.value)}
          className={inputCls}
        />
      </div>
    </div>
  );
}
