import React from "react";

interface RekomendasiTextProps {
  text: string;
  className?: string;
  pointClassName?: string;
}

export default function RekomendasiText({
  text,
  className = "text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed",
  pointClassName = "text-xs text-slate-700 dark:text-slate-300 space-y-1 mt-1 pl-1",
}: RekomendasiTextProps) {
  // Cek apakah teks memiliki pola seperti "Kata sandi terdiri dari :jumlah...;kombinasi..."
  if (text.includes(":") && text.includes(";")) {
    const colonIndex = text.indexOf(":");
    const intro = text.substring(0, colonIndex + 1).trim();
    const rest = text.substring(colonIndex + 1).trim();

    // Pecah berdasarkan titik koma (;)
    const rawPoints = rest.split(";").map((p) => p.trim()).filter(Boolean);

    if (rawPoints.length > 1) {
      const letters = ["a", "b", "c", "d", "e", "f", "g", "h"];
      return (
        <div className={className}>
          <div>{intro}</div>
          <div className={pointClassName}>
            {rawPoints.map((point, idx) => {
              const letter = letters[idx] || `${idx + 1}`;
              // Tambahkan titik koma di akhir kecuali butir terakhir
              const suffix = idx < rawPoints.length - 1 ? ";" : "";
              return (
                <div key={idx} className="flex items-start gap-1.5">
                  <span className="font-semibold">{letter}.</span>
                  <span>{point.endsWith(";") ? point : `${point}${suffix}`}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
  }

  // Jika teks biasa, tampilkan langsung
  return <p className={className}>{text}</p>;
}

