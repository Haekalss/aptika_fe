import React from "react";
import {
  Search,
  FileText,
  Loader2,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { FormulirAsetInformasiItem } from "@/services/smki/asetInformasiService";

interface AsetInformasiTableProps {
  items: FormulirAsetInformasiItem[];
  loading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  selectedBidang: string;
  onBidangChange: (value: string) => void;
  page: number;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  onPageChange: (page: number) => void;
  onView: (id: string | number) => void;
  onDelete: (item: FormulirAsetInformasiItem) => void;
}

export default function AsetInformasiTable({
  items,
  loading,
  search,
  onSearchChange,
  onSearchSubmit,
  selectedBidang,
  onBidangChange,
  page,
  meta,
  onPageChange,
  onView,
  onDelete,
}: AsetInformasiTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Daftar Aset Informasi
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Menampilkan semua formulir rekaman aset informasi dan intangible periode berjalan
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                Unit Kerja:
              </span>
              <select
                value={selectedBidang}
                onChange={(e) => onBidangChange(e.target.value)}
                className="text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              >
                <option value="Semua Unit">Semua Unit</option>
                <option value="Bidang Aplikasi Informatika">Bidang Aplikasi Informatika</option>
              </select>
            </div>

            <form onSubmit={onSearchSubmit} className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari nomor formulir, nama aset, bidang..."
                className="w-64 md:w-80 text-xs bg-white border border-slate-300 rounded-lg pl-9 pr-4 py-2 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </form>
          </div>
        </div>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center text-slate-400">
          <Loader2 className="animate-spin mb-3 text-emerald-600" size={32} />
          <p className="text-sm font-medium">Memuat data formulir aset informasi...</p>
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="py-20 text-center space-y-3">
          <div className="w-16 h-16 mx-auto bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
            <FileText size={32} />
          </div>
          <h3 className="text-base font-bold text-slate-700">
            Belum ada data formulir yang tersedia.
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Silakan klik &quot;+ Tambah Aset Informasi&quot; untuk membuat formulir baru.
          </p>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4 w-12 text-center">No</th>
                <th className="py-3 px-4">Nomor Formulir</th>
                <th className="py-3 px-4">Unit Kerja / Bidang</th>
                <th className="py-3 px-4">Tanggal Dokumen</th>
                <th className="py-3 px-4 text-center">Revisi</th>
                <th className="py-3 px-4">Rincian Tab Data</th>
                <th className="py-3 px-4 text-center">Klasifikasi</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, idx) => {
                const rowNumber = (meta.current_page - 1) * meta.per_page + idx + 1;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-4 px-4 text-center text-slate-500 font-medium">
                      {rowNumber}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-[#065f46]">
                        {item.no_formulir}
                      </div>
                      <div className="text-[11px] text-slate-400">FR-028 &bull; SMKI</div>
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-700">
                      {item.bidang_nama || "Bidang Aplikasi Informatika"}
                    </td>
                    <td className="py-4 px-4 text-slate-600">{item.tanggal}</td>
                    <td className="py-4 px-4 text-center">
                      <span className="px-2.5 py-0.5 text-xs font-semibold bg-slate-100 text-slate-700 rounded-full border border-slate-200">
                        Rev {item.revisi}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {item.unit_kerja_details_count || 0} Dokumen
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-purple-700 font-medium bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                          {item.intangible_details_count || 0} Intangible
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="px-2.5 py-1 text-[11px] font-semibold bg-amber-50 text-amber-800 rounded-full border border-amber-200">
                        {item.klasifikasi_dokumen || "Dokumen Terbatas"}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onView(item.id)}
                          title="Buka Dokumen Resmi"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-emerald-600/30 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Eye size={13} />
                          <span>Lihat</span>
                        </button>
                        <button
                          onClick={() => onDelete(item)}
                          title="Hapus Formulir"
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && meta.last_page > 1 && (
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            Halaman {meta.current_page} dari {meta.last_page} ({meta.total} total data)
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => onPageChange(Math.max(1, page - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              disabled={page >= meta.last_page}
              onClick={() => onPageChange(page + 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
