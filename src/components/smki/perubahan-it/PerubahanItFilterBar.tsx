"use client";

import React from "react";
import { ChevronDown, Plus, Search, X } from "lucide-react";
import { RISIKO_OPTIONS, STATUS_OPTIONS, type UnitKerjaOption } from "@/services/smki/perubahanIt";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1";
const selectCls = `w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 ${focus}`;
const card = "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/90";

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  status: string;
  onStatusChange: (v: string) => void;
  risiko: string;
  onRisikoChange: (v: string) => void;
  unit: string;
  onUnitChange: (v: string) => void;
  unitOptions: UnitKerjaOption[];
  onCreate: () => void;
}

export function PerubahanItFilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  risiko,
  onRisikoChange,
  unit,
  onUnitChange,
  unitOptions,
  onCreate,
}: Props) {
  const filters = [
    {
      id: "f-status",
      label: "Status Permintaan:",
      val: status,
      set: onStatusChange,
      all: "Semua Status",
      opts: STATUS_OPTIONS.map((o) => ({ value: o.value as string, label: o.label })),
    },
    {
      id: "f-risiko",
      label: "Tingkat Risiko:",
      val: risiko,
      set: onRisikoChange,
      all: "Semua Risiko",
      opts: RISIKO_OPTIONS.map((o) => ({ value: o.value as string, label: o.label })),
    },
    {
      id: "f-unit",
      label: "Unit Kerja:",
      val: unit,
      set: onUnitChange,
      all: "Semua Unit Kerja",
      opts: unitOptions.map((u) => ({ value: String(u.id), label: u.nama })),
    },
  ];

  return (
    <div className={`p-5 ${card}`}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <input
            type="text"
            aria-label="Cari permintaan perubahan"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari No. RFC, nomor dokumen, judul, atau pemohon..."
            className={`w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-xs font-medium text-slate-800 placeholder-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-400 ${focus}`}
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Hapus kata kunci"
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-slate-800 ${focus}`}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onCreate}
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 ${focus}`}
        >
          <Plus size={15} aria-hidden="true" /> Tambah Permintaan
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 md:grid-cols-3">
        {filters.map((f) => (
          <div key={f.id}>
            <label htmlFor={f.id} className="mb-1.5 block text-[11px] font-bold text-slate-700 dark:text-slate-200">
              {f.label}
            </label>
            <div className="relative">
              <select
                id={f.id}
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className={`${selectCls} appearance-none pr-9`}
              >
                <option value="">{f.all}</option>
                {f.opts.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
