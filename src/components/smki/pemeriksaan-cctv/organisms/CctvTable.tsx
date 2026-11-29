import {
  Eye, Pencil, Trash2, FileDown, Loader2, AlertCircle, ChevronLeft, ChevronRight,
} from "lucide-react";
import { formatTanggalIndo, PemeriksaanCctv } from "@/services/smki/pemeriksaanCctvService";

interface CctvTableProps {
  items: PemeriksaanCctv[];
  loading: boolean;
  hasFilter: boolean;
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  onPageChange: (page: number) => void;
  onOpenDetail: (item: PemeriksaanCctv) => void;
  onOpenEdit: (item: PemeriksaanCctv) => void;
  onExport: (item: PemeriksaanCctv) => void;
  onDelete: (item: PemeriksaanCctv) => void;
}

const kode = (id: number) => `PMK-${String(id).padStart(3, "0")}`;
const th = "text-left align-middle px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400";

export function CctvTable({
  items,
  loading,
  hasFilter,
  meta,
  onPageChange,
  onOpenDetail,
  onOpenEdit,
  onExport,
  onDelete,
}: CctvTableProps) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-800 dark:text-white">Daftar Pemeriksaan CCTV</h2>
        <span className="text-xs text-slate-400">Menampilkan {items.length} dari {meta.total} data</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm table-fixed min-w-[1040px]">
          <colgroup>
            <col className="w-[5%]" /><col className="w-[9%]" /><col className="w-[15%]" /><col className="w-[11%]" />
            <col className="w-[18%]" /><col className="w-[10%]" /><col className="w-[16%]" /><col className="w-[16%]" />
          </colgroup>
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
              <th className={th}>No</th><th className={th}>Kode</th><th className={th}>Tanggal</th><th className={th}>Lingkup</th>
              <th className={th}>Perangkat Perekaman</th><th className={th}>CCTV</th><th className={th}>Kondisi</th>
              <th className={`${th} text-right`}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-slate-400"><Loader2 size={22} className="animate-spin mx-auto mb-2" />Memuat data pemeriksaan...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-slate-400"><AlertCircle size={22} className="mx-auto mb-2" />{hasFilter ? "Data tidak ditemukan." : "Belum ada data pemeriksaan CCTV yang tersedia."}</td></tr>
            ) : (
              items.map((item, idx) => {
                const total = item.total_cctv ?? 0;
                const masalah = item.bermasalah_count ?? 0;
                return (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800/70 last:border-0 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3 align-middle text-slate-500">{(meta.current_page - 1) * meta.per_page + idx + 1}</td>
                    <td className="px-4 py-3 align-middle">
                      <button onClick={() => onOpenDetail(item)} className="text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap">{kode(item.id)}</button>
                    </td>
                    <td className="px-4 py-3 align-middle text-sm text-slate-700 dark:text-slate-200 whitespace-nowrap">{formatTanggalIndo(item.tanggal_pemeriksaan)}</td>
                    <td className="px-4 py-3 align-middle text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">{item.lingkup}</td>
                    <td className="px-4 py-3 align-middle text-sm text-slate-600 dark:text-slate-300 truncate" title={item.perangkat_perekaman}>{item.perangkat_perekaman}</td>
                    <td className="px-4 py-3 align-middle text-sm text-slate-700 dark:text-slate-200 whitespace-nowrap">{total} unit</td>
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-1.5 flex-nowrap">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300">{Math.max(total - masalah, 0)} Normal</span>
                        {masalah > 0 && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap bg-red-50 text-red-600 border-red-200/70 dark:bg-red-950/50 dark:text-red-300">{masalah} Masalah</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center justify-end gap-0.5 flex-nowrap">
                        <button onClick={() => onOpenDetail(item)} title="Detail" className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"><Eye size={16} /></button>
                        <button onClick={() => onOpenEdit(item)} title="Edit" className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors"><Pencil size={16} /></button>
                        <button onClick={() => onExport(item)} title="Export FR-037" className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"><FileDown size={16} /></button>
                        <button onClick={() => onDelete(item)} title="Hapus" className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!loading && items.length > 0 && (
        <div className="flex items-center justify-between px-4 py-3.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span>Halaman {meta.current_page} dari {meta.last_page}</span>
          <div className="flex items-center gap-1">
            <button disabled={meta.current_page <= 1} onClick={() => onPageChange(Math.max(1, meta.current_page - 1))} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"><ChevronLeft size={14} /></button>
            <button disabled={meta.current_page >= meta.last_page} onClick={() => onPageChange(meta.current_page + 1)} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"><ChevronRight size={14} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
