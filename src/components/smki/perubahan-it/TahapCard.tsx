import React from "react";
import { CalendarDays, CheckCircle2, ChevronDown } from "lucide-react";
import SpesimenTtePreview from "./SpesimenTtePreview";
import { formatTanggal } from "@/services/smki/perubahanIt";
import { inputCls, ReadonlyBox } from "./formHelpers";

export interface TahapCardProps {
  no: number;
  judul: string;
  peran: string;
  nama?: string | null;
  tanggal: string | null;
  ttdSelesai: boolean;
  ttdTeks: string;
  userId?: string | number | null;
  namaId?: string;
  namaValue?: string;
  namaOptions?: { value: string; label: string }[];
  namaPlaceholder?: string;
  onNamaChange?: (v: string) => void;
  error?: string;
}

export function TahapCard({
  no,
  judul,
  peran,
  nama,
  tanggal,
  ttdSelesai,
  ttdTeks,
  userId,
  namaId,
  namaValue,
  namaOptions,
  namaPlaceholder,
  onNamaChange,
  error,
}: TahapCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
      <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
        {no}. {judul}
      </p>
      <p className="mb-3 text-[11px] text-slate-500 dark:text-slate-400">{peran}</p>

      {namaOptions && namaId ? (
        <div>
          <label htmlFor={namaId} className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-200">
            Nama
          </label>
          <div className="relative">
            <select
              id={namaId}
              value={namaValue ?? ""}
              onChange={(e) => onNamaChange?.(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${namaId}-err` : undefined}
              className={`${inputCls(!!error)} appearance-none pr-9`}
            >
              <option value="">{namaPlaceholder ?? "Pilih nama"}</option>
              {namaOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          </div>
          {error && (
            <p id={`${namaId}-err`} className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </div>
      ) : (
        <>
          <p className="mb-1 text-[11px] font-bold text-slate-700 dark:text-slate-200">Nama</p>
          <ReadonlyBox muted={!nama}>{nama || "Belum ditentukan"}</ReadonlyBox>
        </>
      )}

      <p className="mb-1 mt-3 text-[11px] font-bold text-slate-700 dark:text-slate-200">Tanggal</p>
      <ReadonlyBox muted={!tanggal}>
        <span className="flex items-center justify-between gap-2">
          {tanggal ? formatTanggal(tanggal) : "Belum tersedia"}
          <CalendarDays size={13} className="text-slate-400" aria-hidden="true" />
        </span>
      </ReadonlyBox>

      <p className="mb-1 mt-3 text-[11px] font-bold text-slate-700 dark:text-slate-200">Tanda tangan (Spesimen TTE)</p>
      <SpesimenTtePreview userId={userId} fallbackTeks={ttdTeks} />
      {ttdSelesai && (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 size={12} aria-hidden="true" /> {ttdTeks}
        </p>
      )}
    </div>
  );
}
