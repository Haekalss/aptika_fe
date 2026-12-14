import * as React from "react";

export interface AuditPayloadBlockProps {
  label: string;
  values: Record<string, unknown>;
  tone: "before" | "after";
}

/** Molecule: blok JSON nilai sebelum/sesudah perubahan audit log. */
export function AuditPayloadBlock({
  label,
  values,
  tone,
}: AuditPayloadBlockProps) {
  const isBefore = tone === "before";
  return (
    <div>
      <p
        className={`mb-1.5 text-[11px] font-bold uppercase tracking-wider ${
          isBefore ? "text-[#B91C1C]" : "text-[#006B37]"
        }`}
      >
        {label}
      </p>
      <pre
        className={`max-h-48 overflow-x-auto rounded-xl border p-4 font-mono text-xs leading-relaxed text-[#0F172A] ${
          isBefore
            ? "border-[#FECACA] bg-[#FEF2F2]"
            : "border-[#BBF7D0] bg-[#E7F6EE]"
        }`}
      >
        {JSON.stringify(values, null, 2)}
      </pre>
    </div>
  );
}
