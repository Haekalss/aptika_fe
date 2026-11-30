import React from "react";
import { Layers, Clock, AlertCircle, CheckCircle2 } from "lucide-react";

interface AsetInformasiStatCardsProps {
  stats: {
    total_dokumen: number;
    total_unit_kerja: number;
    total_intangible: number;
    total_rahasia: number;
  };
}

export default function AsetInformasiStatCards({
  stats,
}: AsetInformasiStatCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            TOTAL FORMULIR
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900">
            {stats.total_dokumen}
          </h3>
          <p className="text-xs text-slate-500 font-medium">+2 dari bulan lalu</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
          <Layers className="w-6 h-6" />
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            ASET DOKUMEN
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900">
            {stats.total_unit_kerja}
          </h3>
          <p className="text-xs text-slate-500 font-medium">Sheet 1: Dokumen/Data unit</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center text-sky-600">
          <Clock className="w-6 h-6" />
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            ASET INTANGIBLE
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900">
            {stats.total_intangible}
          </h3>
          <p className="text-xs text-slate-500 font-medium">Sheet 2: Penilaian risiko CIA</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
          <AlertCircle className="w-6 h-6" />
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            ASET RAHASIA
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900">
            {stats.total_rahasia}
          </h3>
          <p className="text-xs text-slate-500 font-medium">Klasifikasi rahasia/terbatas</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
          <CheckCircle2 className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
