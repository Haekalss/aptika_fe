import React from "react";
import type { PerubahanItInput } from "@/services/smki/perubahanIt";

export { TahapCard } from "./TahapCard";

export const LIST_PATH = "/smki/perubahan-it";

export const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1";

export const inputCls = (invalid: boolean, readOnly = false) =>
  `w-full rounded-xl border px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
    readOnly ? "bg-slate-50 dark:bg-slate-800/60" : "bg-white dark:bg-slate-800/40"
  } ${invalid ? "border-rose-400 dark:border-rose-600" : "border-slate-200 dark:border-slate-700"}`;

export type Errors = Record<string, string>;

export const EMPTY: PerubahanItInput = {
  nomor_dokumen: "",
  judul: "",
  unit_kerja_id: "",
  perangkat_daerah: "",
  nomor_surat_kontak: "",
  jenis_perubahan: "",
  perubahan_diharapkan: "",
  latar_belakang: "",
  rincian_perubahan: "",
  tingkat_risiko: "",
  keterangan_risiko: "",
  solusi_diharapkan: "",
  risiko_perubahan: "",
  alternatif_perubahan: "",
  estimasi_biaya: "",
  tanggal_perubahan: "",
  jam_mulai: "",
  jam_selesai: "",
  diterima_oleh_id: "",
  disetujui_oleh_id: "",
  dilaksanakan_oleh_id: "",
};

export const FIELD_ORDER = [
  "nomor_dokumen",
  "unit_kerja_id",
  "perangkat_daerah",
  "nomor_surat_kontak",
  "judul",
  "jenis_perubahan",
  "perubahan_diharapkan",
  "latar_belakang",
  "rincian_perubahan",
  "tingkat_risiko",
  "keterangan_risiko",
  "solusi_diharapkan",
  "risiko_perubahan",
  "alternatif_perubahan",
  "estimasi_biaya",
  "tanggal_perubahan",
  "jam_mulai",
  "jam_selesai",
  "diterima_oleh_id",
  "disetujui_oleh_id",
  "dilaksanakan_oleh_id",
  "lampiran",
];

export const WAJIB_SAAT_AJUKAN: { key: keyof PerubahanItInput; msg: string }[] = [
  { key: "unit_kerja_id", msg: "Pilih unit kerja." },
  { key: "perangkat_daerah", msg: "Pilih perangkat daerah." },
  { key: "judul", msg: "Judul perubahan wajib diisi." },
  { key: "jenis_perubahan", msg: "Pilih jenis perubahan." },
  { key: "perubahan_diharapkan", msg: "Perubahan yang diharapkan wajib diisi." },
  { key: "latar_belakang", msg: "Latar belakang perubahan wajib diisi." },
  { key: "rincian_perubahan", msg: "Rincian perubahan wajib diisi." },
  { key: "tingkat_risiko", msg: "Pilih kriteria risiko." },
];

export function validate(v: PerubahanItInput): Errors {
  const e: Errors = {};
  WAJIB_SAAT_AJUKAN.forEach(({ key, msg }) => {
    if (!String(v[key] ?? "").trim()) e[key] = msg;
  });
  return e;
}

export function focusFirstError(errs: Errors) {
  const first = FIELD_ORDER.find((k) => errs[k]);
  if (first) document.getElementById(first)?.focus();
}

export const rupiah = (digits: string) =>
  digits ? `Rp ${new Intl.NumberFormat("id-ID").format(Number(digits))}` : "";

export const pad2 = (n: number) => String(n).padStart(2, "0");
export const tanggalLokal = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
export const jamLokal = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

export const waktuDefault = () => {
  const now = new Date();
  const akhir = new Date(now.getTime() + 60 * 60 * 1000);
  return {
    tanggal: tanggalLokal(now),
    mulai: jamLokal(now),
    selesai: akhir.getDate() === now.getDate() ? jamLokal(akhir) : "23:59",
  };
};

export function Field({
  id,
  label,
  error,
  hint,
  children,
  className = "",
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-100">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-err`} className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
}

export function Section({
  no,
  title,
  subtitle,
  children,
}: {
  no: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-6">
      <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-[11px] font-extrabold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
          {no}
        </span>
        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-800 dark:text-slate-100">{title}</h2>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export function RadioCards<T extends string>({
  name,
  legend,
  options,
  value,
  error,
  cols,
  onChange,
}: {
  name: string;
  legend: string;
  options: { value: T; label: string; desc?: string }[];
  value: string;
  error?: string;
  cols: string;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-err` : undefined}>
      <legend className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-100">{legend}</legend>
      <div className={`grid grid-cols-1 gap-3 ${cols}`}>
        {options.map((o, i) => (
          <label
            key={o.value}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-600 ${
              value === o.value
                ? "border-emerald-600 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/30"
                : error
                ? "border-rose-300 dark:border-rose-700"
                : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
            }`}
          >
            <input
              id={i === 0 ? name : undefined}
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              aria-invalid={error ? true : undefined}
              className="h-4 w-4 flex-shrink-0 text-emerald-700 focus:outline-none"
            />
            <span>
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-100">{o.label}</span>
              {o.desc && <span className="block text-[11px] text-slate-500 dark:text-slate-400">{o.desc}</span>}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-err`} className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function ReadonlyBox({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <div
      className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800/60 ${
        muted ? "text-slate-500 dark:text-slate-400" : "text-slate-800 dark:text-slate-100"
      }`}
    >
      {children}
    </div>
  );
}
