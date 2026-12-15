"use client";

import React from "react";
import { ShortFormConfig } from "@/lib/nav-bot/forms/form-handlers";

interface NavBotMiniFormProps {
  formCfg: ShortFormConfig;
  formValues: Record<string, string>;
  dynamicOptions?: Record<string, string[]>;
  isSubmitting: boolean;
  onChange: (name: string, value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export default function NavBotMiniForm({
  formCfg,
  formValues,
  dynamicOptions,
  isSubmitting,
  onChange,
  onSubmit,
  onCancel,
}: NavBotMiniFormProps) {
  return (
    <div className="mt-2 ml-8 w-[88%] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-xs space-y-2.5">
      {formCfg.fields.map((field) => {
        const selectOptions = dynamicOptions?.[field.name] ?? field.options ?? [];
        return (
          <div key={field.name} className="space-y-1">
            <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {field.label}
              {field.required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            {field.type === "select" ? (
              <select
                value={formValues[field.name] ?? ""}
                onChange={(e) => onChange(field.name, e.target.value)}
                className="w-full h-8 text-xs px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              >
                {selectOptions.length === 0 ? (
                  <option value="">Memuat opsi...</option>
                ) : (
                  selectOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))
                )}
              </select>
            ) : (
              <input
                type="text"
                value={formValues[field.name] ?? ""}
                onChange={(e) => onChange(field.name, e.target.value)}
                placeholder={field.placeholder}
                className="w-full h-8 text-xs px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            )}
          </div>
        );
      })}
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="px-3 py-1.5 text-xs rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium transition-colors"
        >
          {isSubmitting ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </div>
  );
}
