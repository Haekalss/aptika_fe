import * as React from "react";

export interface UserFormFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}

/** Molecule: label + input teks untuk form pengguna. */
export function UserFormField({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
  required = false,
}: UserFormFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#334155]"
      >
        {label} {required && <span className="text-[#B91C1C]">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors focus:border-[#1B3B82] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82]/15"
      />
    </div>
  );
}
