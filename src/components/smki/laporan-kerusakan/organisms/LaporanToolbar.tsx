import { Plus, Search, FileDown } from "lucide-react";

interface LaporanToolbarProps {
  isSupervisor: boolean;
  isExportingBatch: boolean;
  searchQuery: string;
  statusFilter: string;
  tanggalFilter: string;
  onSearchChange: (val: string) => void;
  onStatusChange: (val: string) => void;
  onTanggalChange: (val: string) => void;
  onExportBatch: () => void;
  onOpenCreate: () => void;
}

export function LaporanToolbar({
  isSupervisor,
  isExportingBatch,
  searchQuery,
  statusFilter,
  tanggalFilter,
  onSearchChange,
  onStatusChange,
  onTanggalChange,
  onExportBatch,
  onOpenCreate,
}: LaporanToolbarProps) {
  return (
    <>
      <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Daftar Laporan Kerusakan</h2>
            {isSupervisor ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Supervisor / Admin
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                Teknisi Data Center
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Pantau status perbaikan, penugasan teknisi, dan approval validasi kerusakan data center.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isSupervisor && (
            <button
              onClick={onExportBatch}
              disabled={isExportingBatch}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-sm transition disabled:opacity-50"
              title="Export Rekapitulasi Laporan (Khusus Administrator/Supervisor)"
            >
              <FileDown className="w-4 h-4 text-emerald-700" />
              <span>{isExportingBatch ? "Mengekspor..." : "Export"}</span>
            </button>
          )}

          <button
            onClick={onOpenCreate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white font-semibold text-xs shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Laporan</span>
          </button>
        </div>
      </div>

      <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center gap-3 justify-between">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama aset atau penanggung jawab..."
            className="w-full md:w-80 text-xs bg-white border border-slate-300 rounded-lg pl-9 pr-4 py-2 outline-none focus:border-emerald-600 focus:ring-1 transition"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-emerald-600 transition"
          >
            <option value="all">Semua status</option>
            <option value="Baru">Baru</option>
            <option value="Diproses">Diproses</option>
            <option value="Selesai">Selesai</option>
            <option value="Closed">Closed</option>
          </select>

          <input
            type="date"
            value={tanggalFilter}
            onChange={(e) => onTanggalChange(e.target.value)}
            className="text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-emerald-600 transition"
          />
        </div>
      </div>
    </>
  );
}
