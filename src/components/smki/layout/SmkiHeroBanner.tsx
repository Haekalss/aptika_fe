"use client";

import { LucideIcon, ShieldCheck } from "lucide-react";

interface SmkiHeroBannerProps {
  title: string;
  desc: string;
  icon?: LucideIcon;
}

export default function SmkiHeroBanner({ title, desc, icon: Icon }: SmkiHeroBannerProps) {
  const ActiveIcon = Icon || ShieldCheck;

  return (
    <div
      className="relative overflow-hidden rounded-3xl shadow-xl print:hidden"
      style={{
        background:
          "linear-gradient(135deg, #2e0854 0%, #4c1d95 38%, #6d28d9 72%, #8b5cf6 100%)",
      }}
    >
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-violet-300/70 to-transparent pointer-events-none z-20" />
      <div
        className="absolute inset-0 opacity-[0.16] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(192,132,252,0.35) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-fuchsia-500/15 -translate-y-1/2 translate-x-1/4 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-64 h-64 rounded-full bg-cyan-300/15 translate-y-1/2 blur-2xl pointer-events-none" />
      <div className="absolute right-24 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-violet-400/20 border-dashed pointer-events-none" />
      <div className="absolute right-36 top-1/2 -translate-y-1/2 w-56 h-56 rounded-full border border-fuchsia-300/20 pointer-events-none" />

      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6 px-7 py-7 sm:px-9">
        <div className="flex items-start sm:items-center gap-5 max-w-2xl">
          <div className="relative flex-shrink-0 mt-0.5 sm:mt-0">
            <div className="absolute -inset-2 bg-gradient-to-r from-violet-400 to-fuchsia-500 rounded-2xl blur-md opacity-60" />
            <div className="relative w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/40 shadow-xl shadow-purple-950/40">
              <ActiveIcon size={34} className="text-white drop-shadow-sm" />
            </div>
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold text-violet-200 mb-1">
              Layanan Tata Kelola SMKI Diskominfo Jawa Barat
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-[30px] font-extrabold text-white tracking-tight leading-tight drop-shadow-sm">
              {title}
            </h1>
            <p className="text-xs sm:text-[13px] text-violet-100/95 mt-2 leading-relaxed font-normal">
              {desc}
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center justify-end flex-shrink-0 pr-2 select-none pointer-events-none">
          <svg width="360" height="122" viewBox="0 0 360 122" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="smkiSubVaultGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2e1065" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#5b21b6" stopOpacity="0.88" />
              </linearGradient>
              <linearGradient id="smkiSubShieldGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
            <circle cx="72" cy="61" r="46" stroke="white" strokeOpacity="0.14" strokeWidth="1.2" strokeDasharray="4 4" />
            <circle cx="72" cy="61" r="34" stroke="#7dd3fc" strokeOpacity="0.28" strokeWidth="1.5" />
            <circle cx="72" cy="61" r="24" fill="white" fillOpacity="0.12" />
            <g transform="translate(72, 61)">
              <path d="M0,-24 L20,-16 V-2 C20,13 11,22 0,26 C-11,22 -20,13 -20,-2 V-16 L0,-24 Z" fill="url(#smkiSubShieldGlow)" stroke="white" strokeOpacity="0.65" strokeWidth="1.5" />
              <rect x="-7" y="-3" width="14" height="11" rx="2.5" fill="white" fillOpacity="0.95" />
              <path d="M-4,-3 V-6.5 C-4,-8.8 -2.2,-10.5 0,-10.5 C2.2,-10.5 4,-8.8 4,-6.5 V-3" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="0" cy="2.5" r="1.6" fill="#5b21b6" />
            </g>
            <circle cx="32" cy="36" r="4" fill="#4ade80" />
            <circle cx="110" cy="32" r="3.5" fill="#38bdf8" />
            <circle cx="38" cy="92" r="3.5" fill="#fde047" />
            <line x1="115" y1="61" x2="138" y2="61" stroke="#7dd3fc" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 3" />
            <g transform="translate(138, 10)">
              <rect x="0" y="0" width="206" height="102" rx="13" fill="url(#smkiSubVaultGrad)" stroke="white" strokeOpacity="0.28" strokeWidth="1.3" />
              <rect x="0" y="0" width="206" height="22" rx="13" fill="white" fillOpacity="0.08" />
              <circle cx="13" cy="11" r="3" fill="#f87171" />
              <circle cx="23" cy="11" r="3" fill="#fbbf24" />
              <circle cx="33" cy="11" r="3" fill="#4ade80" />
              <text x="45" y="14" fill="white" fillOpacity="0.8" fontSize="7.5" fontFamily="sans-serif" fontWeight="bold" letterSpacing="0.5">SMKI SECURITY AUDIT</text>
              <rect x="12" y="30" width="112" height="18" rx="5" fill="white" fillOpacity="0.09" stroke="white" strokeOpacity="0.15" strokeWidth="0.8" />
              <circle cx="21" cy="39" r="3.5" fill="#4ade80" />
              <rect x="29" y="36" width="52" height="3.5" rx="1.75" fill="white" fillOpacity="0.85" />
              <rect x="29" y="41.5" width="34" height="2.5" rx="1.25" fill="#c4b5fd" fillOpacity="0.65" />
              <rect x="94" y="35" width="24" height="8" rx="4" fill="#4ade80" fillOpacity="0.25" />
              <text x="99" y="41" fill="#4ade80" fontSize="5.5" fontFamily="sans-serif" fontWeight="bold">PASS</text>
              <rect x="12" y="53" width="112" height="18" rx="5" fill="white" fillOpacity="0.09" stroke="white" strokeOpacity="0.15" strokeWidth="0.8" />
              <circle cx="21" cy="62" r="3.5" fill="#38bdf8" />
              <rect x="29" y="59" width="60" height="3.5" rx="1.75" fill="white" fillOpacity="0.85" />
              <rect x="29" y="64.5" width="40" height="2.5" rx="1.25" fill="#c4b5fd" fillOpacity="0.65" />
              <rect x="94" y="58" width="24" height="8" rx="4" fill="#38bdf8" fillOpacity="0.25" />
              <text x="98" y="64" fill="#7dd3fc" fontSize="5.5" fontFamily="sans-serif" fontWeight="bold">VALID</text>
              <rect x="12" y="76" width="112" height="16" rx="5" fill="white" fillOpacity="0.07" />
              <rect x="18" y="82" width="72" height="4" rx="2" fill="white" fillOpacity="0.2" />
              <rect x="18" y="82" width="62" height="4" rx="2" fill="#a855f7" />
              <text x="96" y="86" fill="white" fillOpacity="0.9" fontSize="6.5" fontFamily="sans-serif" fontWeight="bold">98%</text>
              <rect x="132" y="30" width="62" height="62" rx="9" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.2" strokeWidth="0.9" />
              <circle cx="163" cy="53" r="14" stroke="#4ade80" strokeWidth="2.5" strokeOpacity="0.9" />
              <path d="M157,53 L161,57 L169,49" stroke="#4ade80" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
              <text x="145" y="79" fill="white" fillOpacity="0.9" fontSize="6.5" fontFamily="sans-serif" fontWeight="bold">VERIFIED</text>
              <text x="148" y="87" fill="#c4b5fd" fontSize="5.5" fontFamily="sans-serif">SMKI JABAR</text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
