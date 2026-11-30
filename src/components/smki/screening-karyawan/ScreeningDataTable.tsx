import React from "react";
import { Eye, Pencil, Trash2, Loader2, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { ScreeningKaryawanItem } from "@/services/api";

const BULAN_PENDEK = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

function formatShortDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getDate()} ${BULAN_PENDEK[d.getMonth()]} ${d.getFullYear()}`;
}

interface ScreeningDataTableProps {
  items: ScreeningKaryawanItem[];
  loading: boolean;
  currentPage: number;
  perPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (item: ScreeningKaryawanItem) => void;
}

export default function ScreeningDataTable({
  items,
  loading,
  currentPage,
  perPage,
  totalPages,
  totalCount,
  onPageChange,
  onView,
  onEdit,
  onDelete,
}: ScreeningDataTableProps) {
  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-500 dark:text-slate-400 font-semibold">
              <th className="py-3 px-4 w-12 text-center">No.</th>
              <th className="py-3 px-4">Nama Karyawan</th>
              <th className="py-3 px-4">Jabatan</th>
              <th className="py-3 px-4">Bidang Penempatan</th>
              <th className="py-3 px-4 text-center">Periode</th>
              <th className="py-3 px-4">Tanggal Screening</th>
              <th className="py-3 px-4">Kelengkapan</th>
              <th className="py-3 px-4 text-center w-28">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <Loader2 size={24} className="animate-spin mx-auto mb-2 text-emerald-600" />
                  <span>Memuat data screening karyawan...</span>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <AlertCircle size={28} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                  <span>Tidak ada data screening yang sesuai filter.</span>
                </td>
              </tr>
            ) : (
              items.map((item, idx) => {
                const rowNumber = (currentPage - 1) * perPage + idx + 1;
                const isLengkap = item.kesimpulan === "Administrasi Lengkap";
                return (
                  <tr
                    key={item.id_screening}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-center font-medium text-slate-500">
                      {rowNumber}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                      {item.nama_karyawan}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {item.jabatan?.nama_jabatan || "-"}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {item.bidang?.nama_bidang || "-"}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-600 dark:text-slate-300 font-medium">
                      {item.tahun}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {formatShortDate(item.tanggal_screening)}
                    </td>
                    <td className="py-3.5 px-4">
                      {isLengkap ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800">
                          Administrasi Lengkap
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800">
                          Perlu Melengkapi
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5 text-slate-400">
                        <button
                          type="button"
                          onClick={() => onView(item.id_screening)}
                          title="Lihat Detail"
                          className="p-1.5 rounded-lg hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(item.id_screening)}
                          title="Edit Data"
                          className="p-1.5 rounded-lg hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
                          title="Hapus Data"
                          className="p-1.5 rounded-lg hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-xs text-slate-500">
        <div>
          Showing {items.length > 0 ? (currentPage - 1) * perPage + 1 : 0} to{" "}
          {Math.min(currentPage * perPage, totalCount)} of {totalCount} entries
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1 || loading}
            onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange(pageNum)}
              className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors ${
                currentPage === pageNum
                  ? "bg-[#064e3b] text-white"
                  : "border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage >= totalPages || loading}
            onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </>
  );
}
