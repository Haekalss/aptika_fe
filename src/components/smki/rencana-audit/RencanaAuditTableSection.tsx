import {
  FileDown, FileText, Filter, Loader2, MoreHorizontal, Pencil, Plus, Search, Trash2, X,
} from "lucide-react";
import type { DetailAuditItem, RencanaAuditLookupData, RencanaAuditStats } from "@/services/api";
import { formatTanggalSingkat } from "@/utils/smkiRencanaAuditPdf";

interface RencanaAuditTableSectionProps {
  items: DetailAuditItem[];
  stats: RencanaAuditStats;
  lookups: RencanaAuditLookupData;
  loading: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: string;
  onStatusFilterChange: (v: string) => void;
  filterAuditorId: string;
  onFilterAuditorIdChange: (v: string) => void;
  isFilterDropdownOpen: boolean;
  setIsFilterDropdownOpen: (v: boolean) => void;
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  onOpenExport: () => void;
  onOpenCreate: () => void;
  onOpenEdit: (item: DetailAuditItem) => void;
  onOpenDelete: (item: DetailAuditItem) => void;
}

function StatusBadge({ status }: { status?: string }) {
  switch (status) {
    case "COMPLETED":
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#dcfce7] text-[#15803d]">COMPLETED</span>;
    case "IN PROGRESS":
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#dcfce7] text-[#16a34a]">IN PROGRESS</span>;
    case "PENDING":
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#ffedd5] text-[#ea580c]">PENDING</span>;
    case "SCHEDULED":
    default:
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#dbeafe] text-[#2563eb]">SCHEDULED</span>;
  }
}

export default function RencanaAuditTableSection({
  items, stats, lookups, loading, search, onSearchChange,
  statusFilter, onStatusFilterChange, filterAuditorId, onFilterAuditorIdChange,
  isFilterDropdownOpen, setIsFilterDropdownOpen,
  page, setPage, meta, onOpenExport, onOpenCreate, onOpenEdit, onOpenDelete,
}: RencanaAuditTableSectionProps) {
  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { onSearchChange(e.target.value); setPage(1); }}
              placeholder="Cari prosedur atau auditee..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
            {search && (
              <button onClick={() => onSearchChange("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X size={13} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative">
              <button
                onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all ${
                  isFilterDropdownOpen || filterAuditorId !== "ALL" || statusFilter !== "ALL"
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Filter size={14} className="text-slate-500" />
                <span>Filter</span>
              </button>

              {isFilterDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 p-3.5 bg-white rounded-xl shadow-lg border border-slate-200 z-30 flex flex-col gap-3">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-800">Filter Rencana Audit</span>
                    <button onClick={() => setIsFilterDropdownOpen(false)} className="text-slate-400 hover:text-slate-600">
                      <X size={13} />
                    </button>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Status</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => { onStatusFilterChange(e.target.value); setPage(1); }}
                      className="w-full text-xs p-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-800"
                    >
                      <option value="ALL">Semua Status</option>
                      <option value="SCHEDULED">SCHEDULED</option>
                      <option value="IN PROGRESS">IN PROGRESS</option>
                      <option value="PENDING">PENDING</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Auditor</label>
                    <select
                      value={filterAuditorId}
                      onChange={(e) => { onFilterAuditorIdChange(e.target.value); setPage(1); }}
                      className="w-full text-xs p-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-800"
                    >
                      <option value="ALL">Semua Auditor</option>
                      {lookups.auditors.map((a) => (
                        <option key={a.id_auditor} value={a.id_auditor}>{a.nama_auditor}</option>
                      ))}
                    </select>
                  </div>
                  <div className="pt-1 flex justify-end">
                    <button
                      onClick={() => {
                        onStatusFilterChange("ALL");
                        onFilterAuditorIdChange("ALL");
                        setIsFilterDropdownOpen(false);
                      }}
                      className="text-[11px] text-rose-600 hover:underline font-semibold"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-2xs"
            >
              <FileDown size={14} className="text-slate-500" />
              <span>Ekspor</span>
            </button>

            <button
              onClick={onOpenCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-[#059669] hover:bg-[#047857] active:bg-[#065f46] text-white shadow-2xs transition-colors"
            >
              <Plus size={15} />
              <span>+ Tambah Rencana Audit</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 size={28} className="animate-spin text-[#059669]" />
              <p className="text-xs">Memuat rencana audit...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-xs">
              Tidak ada data rencana audit yang ditemukan.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-800 font-bold bg-white">
                  <th className="py-3 px-4 w-12 text-center font-bold">No</th>
                  <th className="py-3 px-4 min-w-[280px]">Persyaratan / Kontrol / Prosedur SMKI</th>
                  <th className="py-3 px-4 min-w-[240px]">Auditee (Bidang &amp; Lokasi)</th>
                  <th className="py-3 px-4 whitespace-nowrap">Tanggal Audit</th>
                  <th className="py-3 px-4 min-w-[170px]">Auditor</th>
                  <th className="py-3 px-4 text-center w-28 whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => {
                  const rowNumber = (page - 1) * meta.per_page + (idx + 1);
                  return (
                    <tr key={item.id_detail_audit} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-4 text-center text-slate-500 font-normal">{rowNumber}</td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-1.5">
                          <span className="font-bold text-slate-900 leading-snug">{item.kontrol_SMKI}</span>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={item.status} />
                            {item.kode_prosedur && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-normal">
                                <FileText size={11} className="text-slate-400" />
                                <span>{item.kode_prosedur}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800">{item.bidang_nama}</span>
                          <span className="text-[11px] text-slate-400 mt-0.5">{item.lokasi_nama}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap font-medium text-slate-800">
                        {formatTanggalSingkat(item.tanggal_audit)}
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-medium text-slate-800">{item.auditor_nama}</span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <div className="inline-flex items-center justify-center gap-2.5 text-slate-400">
                          <button onClick={() => onOpenEdit(item)} title="Edit Data" className="hover:text-slate-700 transition-colors">
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => onOpenDelete(item)} title="Hapus Data" className="hover:text-red-600 transition-colors">
                            <Trash2 size={15} />
                          </button>
                          <button onClick={() => onOpenEdit(item)} title="Lainnya" className="hover:text-slate-700 transition-colors">
                            <MoreHorizontal size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="py-3 px-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Menampilkan <strong className="text-slate-700">{items.length}</strong> dari <strong className="text-slate-700">{meta.total}</strong> rencana audit aktif
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page <= 1}
              className="px-2.5 py-1 text-xs rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 transition-colors"
            >
              Sebelumnya
            </button>
            {[1, 2].map((num) => (
              <button
                key={num}
                onClick={() => setPage(num)}
                className={`w-6 h-6 rounded text-xs font-bold flex items-center justify-center transition-colors ${
                  page === num ? "bg-[#059669] text-white" : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(p + 1, meta.last_page))}
              disabled={page >= meta.last_page}
              className="px-2.5 py-1 text-xs rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 transition-colors"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        <div
          onClick={() => onStatusFilterChange("SCHEDULED")}
          className="cursor-pointer bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl p-4 flex flex-col justify-between hover:shadow-xs transition-shadow"
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-[#065f46] uppercase tracking-wider mb-2">
            <span>TOTAL AUDIT TERJADWAL</span>
            <span className="text-[11px] text-[#059669] font-normal normal-case">+2 dari bulan lalu</span>
          </div>
          <div className="text-3xl font-extrabold text-[#065f46]">{String(stats.total_terjadwal).padStart(2, "0")}</div>
        </div>

        <div
          onClick={() => onStatusFilterChange("IN PROGRESS")}
          className="cursor-pointer bg-[#eff6ff] border border-[#bfdbfe] rounded-xl p-4 flex flex-col justify-between hover:shadow-xs transition-shadow"
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-[#1e40af] uppercase tracking-wider mb-2">
            <span>DALAM PROSES</span>
            <span className="text-[11px] text-[#2563eb] font-normal normal-case">Berjalan sesuai jadwal</span>
          </div>
          <div className="text-3xl font-extrabold text-[#1e40af]">{String(stats.dalam_proses).padStart(2, "0")}</div>
        </div>

        <div
          onClick={() => onStatusFilterChange("PENDING")}
          className="cursor-pointer bg-[#fffbeb] border border-[#fef3c7] rounded-xl p-4 flex flex-col justify-between hover:shadow-xs transition-shadow"
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-[#b45309] uppercase tracking-wider mb-2">
            <span>BUTUH PERHATIAN</span>
            <span className="text-[11px] text-[#d97706] font-normal normal-case">Menunggu konfirmasi auditee</span>
          </div>
          <div className="text-3xl font-extrabold text-[#b45309]">{String(stats.butuh_perhatian).padStart(2, "0")}</div>
        </div>
      </div>
    </>
  );
}
