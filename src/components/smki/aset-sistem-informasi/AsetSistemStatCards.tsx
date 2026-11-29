import React from "react";
import { Database, Globe, Server, Lock } from "lucide-react";

interface AsetSistemStatCardsProps {
  isLoading: boolean;
  stats: {
    total: number;
    aplikasi_web: number;
    server_vm: number;
    sistem_rahasia: number;
  };
}

export default function AsetSistemStatCards({
  isLoading,
  stats,
}: AsetSistemStatCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Total Sistem</p>
          <h3 className="text-3xl font-black text-slate-800">{isLoading ? "-" : stats.total}</h3>
          <p className="text-xs text-slate-400 mt-1">Terdaftar di katalog</p>
        </div>
        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
          <Database className="w-6 h-6" />
        </div>
      </div>
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Aplikasi Web</p>
          <h3 className="text-3xl font-black text-slate-800">{isLoading ? "-" : stats.aplikasi_web}</h3>
          <p className="text-xs text-slate-400 mt-1">Sistem informasi aktif</p>
        </div>
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
          <Globe className="w-6 h-6" />
        </div>
      </div>
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Server / VM</p>
          <h3 className="text-3xl font-black text-slate-800">{isLoading ? "-" : stats.server_vm}</h3>
          <p className="text-xs text-slate-400 mt-1">Infrastruktur &amp; Virtualisasi</p>
        </div>
        <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
          <Server className="w-6 h-6" />
        </div>
      </div>
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Sistem Rahasia</p>
          <h3 className="text-3xl font-black text-slate-800">{isLoading ? "-" : stats.sistem_rahasia}</h3>
          <p className="text-xs text-slate-400 mt-1">Klasifikasi data tinggi</p>
        </div>
        <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
          <Lock className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
