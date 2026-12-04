"use client";

import {
  Building2,
  CheckCircle2,
  Database,
  Eye,
  FileDown,
  FileText,
  Layers,
  Pencil,
  Plus,
  Search,
  ServerCog,
  Trash2,
} from "lucide-react";
import {
  SavedVirtualizationForm,
  control,
  panel,
  primary,
} from "@/components/smki/virtualisasi/virtualisasiTypes";

interface VirtualisasiDashboardProps {
  forms: SavedVirtualizationForm[];
  filteredForms: SavedVirtualizationForm[];
  storageReady: boolean;
  saving: boolean;
  openingFormId: string | null;
  exporting: boolean;
  searchQuery: string;
  documentStatusFilter: "Semua Status" | "Draf" | "Tersimpan";
  errorMessage: string;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (val: "Semua Status" | "Draf" | "Tersimpan") => void;
  onOpenExport: () => void;
  onStartNew: () => void;
  onOpenDocument: (form: SavedVirtualizationForm) => void;
  onEditForm: (form: SavedVirtualizationForm) => void;
  onDeleteForm: (id: string) => void;
}

export default function VirtualisasiDashboard({
  forms,
  filteredForms,
  storageReady,
  saving,
  openingFormId,
  exporting,
  searchQuery,
  documentStatusFilter,
  errorMessage,
  onSearchChange,
  onStatusFilterChange,
  onOpenExport,
  onStartNew,
  onOpenDocument,
  onEditForm,
  onDeleteForm,
}: VirtualisasiDashboardProps) {
  const instanceCount = forms.reduce(
    (total, form) => total + form.rows.filter((row) => row.namaInstance.trim()).length,
    0,
  );
  const draftCount = forms.filter((form) => form.status === "Draf").length;
  const savedCount = forms.length - draftCount;

  const cards = [
    { label: "Total Formulir", value: forms.length, sub: "Formulir FR-035 tersimpan", icon: Layers, color: "text-blue-600", box: "border-blue-200 bg-blue-50" },
    { label: "Draf", value: draftCount, sub: "Masih dapat dilengkapi", icon: FileText, color: "text-purple-600", box: "border-purple-200 bg-purple-50" },
    { label: "Tersimpan", value: savedCount, sub: "Siap dilihat dan diekspor", icon: CheckCircle2, color: "text-emerald-600", box: "border-emerald-200 bg-emerald-50" },
    { label: "Total Instance", value: instanceCount, sub: `${new Set(forms.map((form) => form.kodeAset).filter(Boolean)).size} server fisik terdaftar`, icon: ServerCog, color: "text-cyan-600", box: "border-cyan-200 bg-cyan-50" },
  ];

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 text-white shadow-lg sm:p-7">
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-56 w-56 rounded-full bg-emerald-400/20 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Formulir Daftar Aset Virtualisasi
            </h1>
            <p className="text-sm leading-relaxed text-emerald-100">
              Inventarisasi server fisik dan instance virtualisasi: kode aset, alamat IP/hostname,
              spesifikasi, pemilik, serta klasifikasi informasi pada formulir FR-035.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold">
            <Building2 size={16} className="text-emerald-200" />
            Dinas Komunikasi dan Informatika Jawa Barat
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className={`${panel} flex items-center justify-between gap-2 p-4`}>
            <div>
              <p className="mb-1 text-xs font-semibold text-slate-500">{card.label}</p>
              <p className={`text-2xl font-black ${card.color}`}>{card.value}</p>
              <p className="mt-1 text-[11px] text-slate-400">{card.sub}</p>
            </div>
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${card.box} ${card.color}`}>
              <card.icon size={22} />
            </div>
          </div>
        ))}
      </div>

      <section className={`${panel} space-y-4 p-5`}>
        <label className="relative block">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            aria-label="Cari formulir aset virtualisasi"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari kode aset, nama server, lokasi, atau nomor dokumen..."
            className={`${control} rounded-2xl py-3 pl-11 text-sm`}
          />
        </label>
        <div className="flex flex-row items-end justify-between gap-5">
          <label className="block min-w-0 flex-1 text-xs font-semibold text-slate-500">
            Bidang
            <select aria-label="Bidang" value="Dinas Komunikasi dan Informatika" disabled className={`${control} mt-1.5 min-w-[320px] disabled:cursor-not-allowed disabled:opacity-100`}>
              <option value="Dinas Komunikasi dan Informatika">Dinas Komunikasi dan Informatika</option>
            </select>
          </label>
          <div className="flex items-end justify-end gap-2">
            <label className="block text-xs font-semibold text-slate-500">
              Status Dokumen
              <select
                aria-label="Filter status dokumen"
                value={documentStatusFilter}
                onChange={(event) => onStatusFilterChange(event.target.value as typeof documentStatusFilter)}
                className={`${control} mt-1.5 min-w-[200px]`}
              >
                <option value="Semua Status">Semua Status</option>
                <option value="Draf">Simpan Draft</option>
                <option value="Tersimpan">Tersimpan</option>
              </select>
            </label>
            <button
              type="button"
              onClick={onOpenExport}
              disabled={exporting}
              aria-busy={exporting}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-700 transition-colors hover:bg-teal-100 disabled:cursor-wait disabled:opacity-70"
            >
              <FileDown size={15} />
              Ekspor (DOCX)
            </button>
            <button type="button" onClick={onStartNew} className={primary}>
              <Plus size={15} />
              Tambah Formulir
            </button>
          </div>
        </div>
        <p className="text-right text-[11px] text-slate-400">
          Menampilkan {filteredForms.length} dari {forms.length} formulir
        </p>
      </section>

      {errorMessage && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </p>
      )}

      <section className={`${panel} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white">Daftar Aset Virtualisasi</h2>
          <p className="text-[11px] text-slate-400">
            {storageReady ? `Menampilkan ${filteredForms.length} dari ${forms.length} formulir` : "Memuat data..."}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="border-y border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
              <tr>
                {["No", "Kode Aset", "Nama Aset", "Lokasi", "Jumlah Instance", "Status", "Klasifikasi", "Aksi"].map((label) => (
                  <th key={label} scope="col" className="px-5 py-3 text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {!storageReady ? (
                <tr><td colSpan={8} className="p-12 text-center text-sm text-slate-500">Memuat daftar formulir...</td></tr>
              ) : filteredForms.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center">
                    <div className="flex flex-col items-center text-slate-400">
                      <Database className="mb-3 h-10 w-10 text-slate-300" />
                      <p className="text-sm font-semibold text-slate-600">Belum ada data aset virtualisasi</p>
                      <p className="mt-1 text-xs">Pilih Tambah Formulir untuk mulai mengisi FR-035.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredForms.map((form, index) => {
                  const classifications = [...new Set(form.rows.map((row) => row.klasifikasi).filter(Boolean))].join(", ");
                  return (
                    <tr key={form.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-4 text-xs text-slate-500">{index + 1}</td>
                      <td className="px-5 py-4 text-xs font-semibold text-slate-700 dark:text-slate-200">{form.kodeAset}</td>
                      <td className="px-5 py-4 text-xs font-bold text-emerald-700 dark:text-emerald-400">{form.namaAset}</td>
                      <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">{form.lokasiAset}</td>
                      <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">{form.rows.filter((row) => row.namaInstance.trim()).length}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-md border px-2 py-1 text-[10px] font-semibold ${
                          form.status === "Draf"
                            ? "border-purple-200 bg-purple-50 text-purple-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}>
                          {form.status ?? "Tersimpan"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">{classifications || "-"}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => onOpenDocument(form)} disabled={openingFormId !== null} aria-label="Lihat dokumen" className="rounded-lg p-2 text-slate-400 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50">
                            <Eye size={15} />
                          </button>
                          <button type="button" onClick={() => onEditForm(form)} disabled={openingFormId !== null || saving} aria-label="Edit formulir" className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50">
                            <Pencil size={15} />
                          </button>
                          <button type="button" onClick={() => onDeleteForm(form.id)} disabled={openingFormId !== null || saving} aria-label="Hapus formulir" className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50">
                            <Trash2 size={15} />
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
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-[11px] text-slate-400">
          <span>Data tersimpan pada server</span>
          <span>FR-035</span>
        </div>
      </section>
    </div>
  );
}
