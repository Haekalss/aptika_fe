import React from "react";

export interface AptikaBrandMarkProps {
  variant?: "sidebar" | "hero" | "mobile";
  className?: string;
}

/**
 * Atom: Official APTIKA Tools + Lambang Provinsi Jawa Barat lockup across hero, mobile, and sidebar.
 */
export function AptikaBrandMark({
  variant = "sidebar",
  className = "",
}: AptikaBrandMarkProps) {
  if (variant === "hero") {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <img
          src="/logo-aptika.png"
          alt="Logo APTIKA Tools"
          width={44}
          height={44}
          className="w-11 h-11 rounded-2xl object-cover shadow-lg ring-1 ring-white/25"
        />
        <div>
          <p className="text-base font-extrabold tracking-tight text-white leading-none">
            APTIKA Tools
          </p>
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className="w-4 h-4 rounded-full bg-white p-0.5 flex items-center justify-center shrink-0">
              <img
                src="/logo-jabar.png"
                alt="Lambang Provinsi Jawa Barat"
                width={12}
                height={12}
                className="w-full h-full object-contain"
              />
            </span>
            <span className="text-xs font-medium text-[#CBD5E1]">
              Diskominfo Provinsi Jawa Barat
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "mobile") {
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <img
          src="/logo-aptika.png"
          alt="Logo APTIKA Tools"
          width={32}
          height={32}
          className="w-8 h-8 rounded-lg object-cover shadow-sm"
        />
        <div>
          <p className="text-xs font-extrabold text-[#0E2454] leading-none">
            APTIKA Tools
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5">
            Diskominfo Provinsi Jawa Barat
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 min-w-0 ${className}`}>
      <img
        src="/logo-aptika.png"
        alt="Logo APTIKA Tools"
        width={36}
        height={36}
        className="w-9 h-9 rounded-xl object-cover ring-1 ring-white/20 shrink-0"
      />
      <div className="min-w-0">
        <p className="text-sm font-extrabold tracking-tight text-white leading-tight truncate">
          APTIKA Tools
        </p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <img
            src="/logo-jabar.png"
            alt="Lambang Provinsi Jawa Barat"
            width={11}
            height={11}
            className="w-3 h-3 object-contain shrink-0"
          />
          <span className="text-[11px] font-medium text-[#CBD5E1] truncate">
            Diskominfo Jabar
          </span>
        </div>
      </div>
    </div>
  );
}
