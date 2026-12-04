import React from "react";
import { Search, Filter, RefreshCcw, Plus, Loader2, FileText } from "lucide-react";

interface AsetSistemTableProps {
  dataAset: any[];
  isLoading: boolean;
  onRefresh: () => void;
  onOpenModal: () => void;
}

function getKlasifikasiBadgeClass(klasifikasi?: string): string {
  if (klasifikasi === "Rahasia") return "bg-rose-100 text-rose-700";
  if (klasifikasi === "Internal") return "bg-amber-100 text-amber-700";
  return "bg-emerald-100 text-emerald-700";
}

export default function AsetSistemTable({
  dataAset,
  isLoading,
  onRefresh,
  onOpenModal,
}: AsetSistemTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
      <div className="p-4 border-b border-slate-100 flex flex-col lg:flex-row items-center justify-between gap-4 bg-slate-50/50">
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">Kategori:</span>
            <select className="border border-slate-300 rounded-lg text-sm px-3 py-2 text-slate-700 focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669]">
              <option value="">Semua Kategori</option>
              <option value="Sistem Informasi">Sistem Informasi (Aplikasi)</option>
              <option value="Virtualisasi">Virtualisasi (Server/VM)</option>
              <option value="Aset TI">Aset TI (Infrastruktur)</option>
            </select>
          </div>
          <div className="relative flex-grow lg:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama sistem, IP..."
              className="w-full border border-slate-300 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#059669] focus:ring-1 focus:ring-[#059669]"
            />
          </div>
        </div>
        <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button
            onClick={onRefresh}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
          </button>
          <button
            onClick={onOpenModal}
            className="flex items-center gap-2 px-4 py-2 bg-[#059669] text-white rounded-lg text-sm font-bold hover:bg-[#047857] shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> Tambah Aset
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-bold uppercase tracking-wider">
              <th className="p-4 w-12 text-center">NO</th>
              <th className="p-4">KODE ASET</th>
              <th className="p-4">NAMA SISTEM / DOMAIN</th>
              <th className="p-4">IP ADDRESS</th>
              <th className="p-4">KATEGORI</th>
              <th className="p-4">KLASIFIKASI</th>
              <th className="p-4 text-center">AKSI</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={7} className="p-12 text-center text-slate-500">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-[#059669]" />
                  Memuat data aset...
                </td>
              </tr>
            )}
            {!isLoading && dataAset.length === 0 && (
              <tr>
                <td colSpan={7} className="p-12 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <FileText className="w-12 h-12 mb-3 text-slate-300" />
                    <p className="text-sm font-semibold text-slate-600">
                      Belum ada data aset sistem informasi yang tersedia.
                    </p>
                    <p className="text-xs mt-1">
                      Silakan klik &quot;+ Tambah Aset&quot; untuk mendata sistem baru.
                    </p>
                  </div>
                </td>
              </tr>
            )}
            {!isLoading &&
              dataAset.map((item, index) => (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-4 text-center text-sm font-semibold text-slate-600">{index + 1}</td>
                  <td className="p-4 text-sm text-slate-700">
                    {item.kode_sistem_info || item.kode_virtualisasi || item.kode_aset_ti || "-"}
                  </td>
                  <td className="p-4 text-sm font-bold text-[#059669]">{item.nama_sistem}</td>
                  <td className="p-4 text-sm text-slate-600">{item.ip_address || "-"}</td>
                  <td className="p-4 text-sm text-slate-600">{item.kategori_sistem || "-"}</td>
                  <td className="p-4 text-sm">
                    <span
                      className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${getKlasifikasiBadgeClass(
                        item.klasifikasi
                      )}`}
                    >
                      {item.klasifikasi || "Publik"}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button className="text-blue-600 hover:text-blue-800 text-xs font-bold bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-white">
        <span className="text-xs text-slate-500 font-medium">Menampilkan {dataAset.length} data aset</span>
        <div className="flex gap-1">
          <button className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-400 cursor-not-allowed">
            Sebelumnya
          </button>
          <button className="px-3 py-1.5 border border-slate-200 bg-[#059669] text-white rounded text-xs font-bold">
            1
          </button>
          <button className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-400 cursor-not-allowed">
            Selanjutnya
          </button>
        </div>
      </div>
    </div>
  );
}
