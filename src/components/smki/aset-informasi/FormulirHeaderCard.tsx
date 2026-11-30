import React from "react";
import { FileText } from "lucide-react";

interface FormulirHeaderCardProps {
  title: string;
  subtitle: string;
  noFormulir: string;
  onNoFormulirChange: (val: string) => void;
  revisi: string;
  onRevisiChange: (val: string) => void;
  tanggal: string;
  onTanggalChange: (val: string) => void;
  bidangNama: string;
  onBidangNamaChange: (val: string) => void;
}

export default function FormulirHeaderCard({
  title,
  subtitle,
  noFormulir,
  onNoFormulirChange,
  revisi,
  onRevisiChange,
  tanggal,
  onTanggalChange,
  bidangNama,
  onBidangNamaChange,
}: FormulirHeaderCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
          <FileText size={18} />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-white">
            {title}
          </h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            No. Formulir <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={noFormulir}
            onChange={(e) => onNoFormulirChange(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Revisi <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={revisi}
            onChange={(e) => onRevisiChange(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Tanggal <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            required
            value={tanggal}
            onChange={(e) => onTanggalChange(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Bidang
          </label>
          <input
            type="text"
            value={bidangNama}
            onChange={(e) => onBidangNamaChange(e.target.value)}
            placeholder="Contoh: Bidang Aplikasi Informatika"
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
      </div>
    </div>
  );
}
