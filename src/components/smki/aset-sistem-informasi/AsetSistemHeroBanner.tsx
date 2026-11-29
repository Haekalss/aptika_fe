import React from "react";
import { Database, Info, ShieldCheck } from "lucide-react";

function LayersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

export default function AsetSistemHeroBanner() {
  return (
    <div className="bg-[#059669] rounded-2xl p-6 text-white flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shadow-sm relative overflow-hidden">
      <div className="flex items-start gap-4 relative z-10">
        <div className="p-3 bg-white/20 rounded-xl mt-1">
          <Database className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Daftar Aset Sistem Informasi
          </h1>
          <p className="text-white text-sm mt-1 max-w-2xl">
            Modul pendataan, spesifikasi teknis, infrastruktur, dan inventarisasi Sistem Elektronik (Aplikasi/Server) sesuai standar FR-036.
          </p>
          <button className="flex items-center gap-1.5 text-xs font-semibold text-white hover:text-slate-200 mt-3 transition-colors">
            <Info className="w-4 h-4" />
            Info/Bantuan
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-2 relative z-10 w-full lg:w-auto">
        <div className="flex items-center gap-2 bg-black/10 px-4 py-2.5 rounded-lg border border-white/10">
          <LayersIcon className="w-5 h-5 text-white" />
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-white uppercase tracking-wider">Bidang</span>
            <span className="text-sm font-semibold text-white">Bidang Aplikasi Informatika</span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-black/10 px-4 py-2.5 rounded-lg border border-white/10">
          <ShieldCheck className="w-5 h-5 text-white" />
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-white uppercase tracking-wider">Status Layanan</span>
            <span className="text-sm font-semibold text-white">Aktif &amp; Beroperasi</span>
          </div>
        </div>
      </div>
    </div>
  );
}
