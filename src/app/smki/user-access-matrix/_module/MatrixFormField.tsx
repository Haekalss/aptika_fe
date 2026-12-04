import type { ReactNode } from "react";

export function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1.5"
      >
        {label}
        {required && (
          <>
            <span className="text-red-500" aria-hidden="true"> *</span>
            <span className="sr-only"> wajib sebelum Simpan</span>
          </>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-red-600 text-[11px] mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
