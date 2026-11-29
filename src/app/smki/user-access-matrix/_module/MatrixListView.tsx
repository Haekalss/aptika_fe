import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Eye,
  FileDown,
  FileEdit,
  KeyRound,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { formatDate, type MatrixRecord } from "./model";
import { Badge, control, exportButton, panel, primary, secondary } from "./ui";

interface MatrixListViewProps {
  matrices: MatrixRecord[];
  filtered: MatrixRecord[];
  visible: MatrixRecord[];
  masters?: Record<string, any> | null;
  error?: string | null;
  search: string;
  status: string;
  month: string;
  unit: string;
  currentPage: number;
  pages: number;
  perPage: number;
  onSearchChange: (val: string) => void;
  onStatusChange: (val: string) => void;
  onMonthChange: (val: string) => void;
  onUnitChange: (val: string) => void;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  onResetFilter: () => void;
  onOpen: (record: MatrixRecord | null, target: "list" | "form" | "detail") => void;
  onDelete: (record: MatrixRecord) => void;
  onExport: (records: MatrixRecord[]) => void;
}

export default function MatrixListView({
  matrices,
  filtered,
  visible,
  masters,
  error,
  search,
  status,
  month,
  unit,
  currentPage,
  pages,
  perPage,
  onSearchChange,
  onStatusChange,
  onMonthChange,
  onUnitChange,
  onPageChange,
  onPerPageChange,
  onResetFilter,
  onOpen,
  onDelete,
  onExport,
}: MatrixListViewProps) {
  const cards = [
    { title: "Total Formulir", value: matrices.length, note: "Terdaftar di FR-033", icon: ClipboardCheck, color: "text-blue-600 bg-blue-50 border-blue-200" },
    { title: "Draf", value: matrices.filter((item) => item.status === "Draf").length, note: "Belum final", icon: FileEdit, color: "text-violet-600 bg-violet-50 border-violet-200" },
    { title: "Tersimpan", value: matrices.filter((item) => item.status === "Tersimpan").length, note: "Formulir sudah lengkap", icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
    { title: "Total Role", value: matrices.reduce((sum, item) => sum + item.roles.length, 0), note: "Pada seluruh formulir", icon: KeyRound, color: "text-amber-600 bg-amber-50 border-amber-200" },
  ];

  return (
    <div className="space-y-6 pb-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.title} className={`${panel} p-4 flex items-center justify-between gap-2`}>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">{card.title}</p>
              <p className="text-2xl font-black text-slate-800 dark:text-white">{card.value}</p>
              <p className="text-[10px] text-slate-400 mt-1">{card.note}</p>
            </div>
            <div className={`w-11 h-11 border rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
              <card.icon size={21} />
            </div>
          </div>
        ))}
      </div>

      <div className={`${panel} p-5 space-y-4`}>
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Cari formulir daftar role"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Cari nomor, unit kerja, atau role..."
              className={`${control} pl-10`}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => onExport(filtered)} disabled={!filtered.length} className={exportButton}>
              <FileDown size={15} /> Ekspor (DOCX)
            </button>
            <button onClick={() => onOpen(null, "form")} disabled={!!error} className={primary}>
              <Plus size={15} /> Tambah Formulir
            </button>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label htmlFor="uam-status" className="block text-[11px] font-bold text-slate-500 mb-1">Status Dokumen:</label>
            <select id="uam-status" className={control} value={status} onChange={(event) => onStatusChange(event.target.value)}>
              <option value="">Semua Status</option>
              <option>Draf</option>
              <option>Tersimpan</option>
            </select>
          </div>
          <div>
            <label htmlFor="uam-month" className="block text-[11px] font-bold text-slate-500 mb-1">Bulan Dokumen:</label>
            <input id="uam-month" type="month" value={month} onChange={(event) => onMonthChange(event.target.value)} className={control} />
          </div>
          <div>
            <label htmlFor="uam-unit" className="block text-[11px] font-bold text-slate-500 mb-1">Unit Kerja:</label>
            <select
              id="uam-unit"
              className={control}
              value={unit}
              onChange={(event) => onUnitChange(event.target.value)}
            >
              <option value="">Semua Unit Kerja</option>
              {masters?.units.map((item: { id: number | string; name: string }) => <option key={item.id} value={item.name}>{item.name}</option>)}
            </select>
          </div>
        </div>
        {(search || status || month || unit) && (
          <button className={secondary} onClick={onResetFilter}><RotateCcw size={13} /> Reset Filter</button>
        )}
      </div>

      <section className={`${panel} overflow-hidden`}>
        <div className="px-5 py-4 flex flex-wrap justify-between gap-2">
          <h2 className="text-sm font-bold">Daftar User Access Matrix</h2>
          <p className="text-[11px] text-slate-400">Menampilkan {filtered.length} dari {matrices.length} formulir</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-y border-slate-200 dark:border-slate-700">
              <tr>
                {["Formulir", "Unit Kerja", "Jumlah Role", "Last Update", "Status", "Aksi"].map((label) => (
                  <th key={label} scope="col" className="px-5 py-3 text-[10px] uppercase font-semibold text-slate-500">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visible.map((record) => (
                <tr key={record.id} className="hover:bg-violet-50/30 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <button className="text-xs font-bold text-left hover:text-violet-600" onClick={() => onOpen(record, "detail")}>
                      User Access Matrix
                    </button>
                    <p className="text-[10px] text-slate-400 mt-1">{record.number} · {record.documentNumber}</p>
                  </td>
                  <td className="px-5 py-4 text-xs">{record.unit || "Belum diisi"}</td>
                  <td className="px-5 py-4 text-xs">{record.roles.length}</td>
                  <td className="px-5 py-4 text-[11px]">{formatDate(record.updatedAt.slice(0, 10), false)}</td>
                  <td className="px-5 py-4"><Badge value={record.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1">
                      <button aria-label={`Lihat ${record.number}`} title="Lihat Detail" onClick={() => onOpen(record, "detail")} className="p-2 text-slate-400 hover:text-violet-600"><Eye size={15} /></button>
                      <button aria-label={`Ubah ${record.number}`} title="Ubah" onClick={() => onOpen(record, "form")} className="p-2 text-slate-400 hover:text-blue-600"><Pencil size={15} /></button>
                      <button aria-label={`Ekspor ${record.number}`} title="Ekspor DOCX" onClick={() => onExport([record])} className="p-2 text-slate-400 hover:text-emerald-600"><FileDown size={15} /></button>
                      <button aria-label={`Hapus ${record.number}`} title="Hapus" onClick={() => onDelete(record)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!visible.length && (
          <div role="status" className="text-center px-5 py-12">
            <ClipboardCheck size={28} className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-bold text-slate-600">
              {matrices.length ? "Tidak ada formulir sesuai filter" : "Belum ada formulir FR-033"}
            </p>
            <p className="text-xs text-slate-400 mt-2">
              {matrices.length ? "Ubah pencarian atau reset filter." : "Pilih Tambah Formulir untuk mulai mencatat role dan akses."}
            </p>
          </div>
        )}
        <div className="px-5 py-4 flex flex-col sm:flex-row gap-3 items-center justify-between border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
          <p>Menampilkan {filtered.length ? (currentPage - 1) * perPage + 1 : 0}–{Math.min(currentPage * perPage, filtered.length)} dari {filtered.length} formulir</p>
          <div className="flex items-center gap-2">
            <select aria-label="Jumlah formulir per halaman" value={perPage} onChange={(event) => onPerPageChange(Number(event.target.value))} className="bg-transparent">
              {[10, 20, 50].map((size) => <option key={size} value={size}>{size} per halaman</option>)}
            </select>
            <button aria-label="Halaman sebelumnya" disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)} className="p-2 disabled:opacity-30"><ChevronLeft size={14} /></button>
            <span className="px-3 py-2 rounded-lg bg-violet-600 text-white">{currentPage}</span>
            <button aria-label="Halaman berikutnya" disabled={currentPage >= pages} onClick={() => onPageChange(currentPage + 1)} className="p-2 disabled:opacity-30"><ChevronRight size={14} /></button>
          </div>
        </div>
      </section>
    </div>
  );
}
