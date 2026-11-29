"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  Save,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  DEFAULT_SMKI_UNITS,
  type MatrixDocument,
  type MatrixLookup,
} from "@/services/smki/matrixCompetencyService";

interface MatrixDetailHeaderProps {
  doc: MatrixDocument;
  lookup: MatrixLookup | null;
  unitTitle: string;
  isDirty: boolean;
  saving: boolean;
  exporting: boolean;
  roleGroupsCount: number;
  employeesCount: number;
  gapCount: number;
  employeesWithGap: number;
  onBack: () => void;
  onDiscard: () => void;
  onExport: () => void;
  onSave: () => void;
  onUnitChange: (value: string) => void;
}

export default function MatrixDetailHeader({
  doc,
  lookup,
  unitTitle,
  isDirty,
  saving,
  exporting,
  roleGroupsCount,
  employeesCount,
  gapCount,
  employeesWithGap,
  onBack,
  onDiscard,
  onExport,
  onSave,
  onUnitChange,
}: MatrixDetailHeaderProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-start gap-3.5">
          <button
            type="button"
            onClick={onBack}
            className="mt-0.5 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50/50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <ArrowLeft size={14} /> Kembali
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                FR-031
              </span>
              <h1 className="text-base font-extrabold text-slate-900 dark:text-white">
                Matriks Kompetensi SMKI — {unitTitle}
              </h1>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Kelola standar kompetensi peran, penilaian pegawai, analisis kesenjangan (gap), dan usulan training dalam satu tampilan terpadu.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isDirty && (
            <button
              type="button"
              onClick={onDiscard}
              title="Buang semua perubahan yang belum disimpan"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <RotateCcw size={14} /> Buang Perubahan
            </button>
          )}
          <button
            type="button"
            onClick={onExport}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            {exporting ? <Loader2 size={15} className="animate-spin" /> : <FileSpreadsheet size={15} />}
            Ekspor Excel FR-031 (.xlsx)
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving || !isDirty}
            title={isDirty ? "Simpan perubahan lalu kembali ke daftar" : "Tidak ada perubahan yang perlu disimpan"}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Simpan Perubahan
            {isDirty && !saving && (
              <span className="inline-block h-2 w-2 rounded-full bg-amber-300" aria-hidden="true" title="Ada perubahan belum disimpan" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex flex-col justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50 sm:col-span-2">
          <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Unit Kerja / Bidang SMKI Aktif (Acuan Employee &amp; Gap Analisis)
          </label>
          <div className="mt-1 flex items-center gap-2">
            <Building2 size={15} className="shrink-0 text-emerald-600" />
            <input
              value={doc.nama_unit_kerja ?? ""}
              onChange={(e) => onUnitChange(e.target.value)}
              list="mx-unit-global"
              placeholder="Pilih atau ketik nama bidang (cth. SMKI Bidang Aplikasi Informatika)..."
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <datalist id="mx-unit-global">
              {DEFAULT_SMKI_UNITS.map((u) => (
                <option key={u} value={u} />
              ))}
              {lookup?.unit_kerja.map((u) => (
                <option key={u.id} value={u.nama} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Standar Peran</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">
              {roleGroupsCount} <span className="text-xs font-semibold text-slate-500">Bidang ({doc.roles.length} peran)</span>
            </p>
          </div>
          <ShieldCheck size={20} className="text-emerald-600" />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Pegawai Dinilai</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">
              {employeesCount} <span className="text-xs font-semibold text-slate-500">Baris</span>
            </p>
          </div>
          <Users size={20} className="text-blue-600" />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Total Titik Gap</p>
            <p className={`text-lg font-black ${gapCount > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
              {gapCount} <span className="text-xs font-semibold text-slate-500">({employeesWithGap} pegawai)</span>
            </p>
          </div>
          {gapCount > 0 ? <AlertTriangle size={20} className="text-rose-500" /> : <CheckCircle2 size={20} className="text-emerald-600" />}
        </div>
      </div>
    </div>
  );
}
