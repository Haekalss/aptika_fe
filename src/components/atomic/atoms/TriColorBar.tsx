import React from "react";

export interface TriColorBarProps {
  variant?: "strip" | "pills";
  className?: string;
}

/**
 * Atom: Signature 3-color Jawa Barat identity accent (Sky Blue, Jabar Green, Padi Gold).
 */
export function TriColorBar({
  variant = "strip",
  className = "",
}: TriColorBarProps) {
  if (variant === "pills") {
    return (
      <div aria-hidden="true" className={`flex items-center gap-1.5 ${className}`}>
        <span className="w-10 h-1 rounded-full bg-[#38BDF8]" />
        <span className="w-6 h-1 rounded-full bg-[#00A859]" />
        <span className="w-4 h-1 rounded-full bg-[#FACC15]" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`h-[3px] w-full grid grid-cols-3 shrink-0 ${className}`}
    >
      <span className="bg-[#38BDF8]" />
      <span className="bg-[#00A859]" />
      <span className="bg-[#FACC15]" />
    </div>
  );
}
