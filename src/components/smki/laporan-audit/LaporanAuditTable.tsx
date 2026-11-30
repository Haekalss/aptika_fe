"use client";

import {
  Search,
  Eye,
  Pencil,
  Trash2,
  Printer,
  FileDown,
  Building2,
  Calendar,
  User,
  Filter,
  RefreshCw,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { SmkiLaporanAudit, SmkiUnitKerja } from "@/services/api";
import { LaporanAuditTableRow } from "./LaporanAuditTableRow";
import { LaporanAuditTablePagination } from "./LaporanAuditTablePagination";

interface LaporanAuditTableProps {
  items: SmkiLaporanAudit[];
  unitKerjas: SmkiUnitKerja[];
  isLoading: boolean;
  search: string;
  selectedUnit: string;
  selectedStatus: string;
  showFilterDropdown: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  isExportingId: number | null;
  onSearchChange: (val: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  onUnitChange: (val: string) => void;
  onStatusChange: (val: string) => void;
  onToggleFilterDropdown: () => void;
  onRefresh: () => void;
  onPageChange: (page: number) => void;
  onNavigate: (path: string) => void;
  onExportDocx: (e: React.MouseEvent, item: SmkiLaporanAudit) => void;
  onDeleteClick: (item: SmkiLaporanAudit) => void;
  formatTanggalIndo: (dateStr?: string) => string;
}

export function LaporanAuditTable({
  items,
  unitKerjas,
  isLoading,
  search,
  selectedUnit,
  selectedStatus,
  showFilterDropdown,
  currentPage,
  totalPages,
  totalItems,
  isExportingId,
  onSearchChange,
  onSearchSubmit,
  onUnitChange,
  onStatusChange,
  onToggleFilterDropdown,
  onRefresh,
  onPageChange,
  onNavigate,
  onExportDocx,
  onDeleteClick,
  formatTanggalIndo,
}: LaporanAuditTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Daftar Laporan Audit</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Menampilkan semua rekaman audit internal periode berjalan
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                Unit Kerja:
              </span>
              <select
                value={selectedUnit}
                onChange={(e) => onUnitChange(e.target.value)}
                className="text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              >
                <option value="Semua Unit">Semua Unit</option>
                {unitKerjas.map((uk) => (
                  <option key={uk.id_unit_kerja} value={uk.nama_unit_kerja}>
                    {uk.nama_unit_kerja}
                  </option>
                ))}
              </select>
            </div>

            <form onSubmit={onSearchSubmit} className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari nomor laporan, unit kerja, auditor..."
                className="w-64 md:w-80 text-xs bg-white border border-slate-300 rounded-lg pl-9 pr-4 py-2 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </form>

            <div className="relative">
              <button
                onClick={onToggleFilterDropdown}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition"
              >
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <span>Filter</span>
                {selectedStatus !== "Semua" && (
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                )}
              </button>

              {showFilterDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-20">
                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Filter Status
                  </div>
                  {["Semua", "Draft", "Sedang Ditinjau", "Selesai"].map((st) => (
                    <button
                      key={st}
                      onClick={() => onStatusChange(st)}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${
                        selectedStatus === st
                          ? "font-bold text-emerald-700 bg-emerald-50"
                          : "text-slate-700"
                      }`}
                    >
                      <span>{st}</span>
                      {selectedStatus === st && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={onRefresh}
              title="Refresh Data"
              className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              <th className="py-3 px-4 w-12 text-center">No</th>
              <th className="py-3 px-4">Nomor Laporan</th>
              <th className="py-3 px-4">Unit Kerja</th>
              <th className="py-3 px-4">Auditor / Auditee</th>
              <th className="py-3 px-4">Tanggal Audit</th>
              <th className="py-3 px-4 text-center">Kategori</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {isLoading && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
                    <span>Memuat data laporan audit...</span>
                  </div>
                </td>
              </tr>
            )}
            {!isLoading && items.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FileText className="w-8 h-8 text-slate-300" />
                    <span className="font-semibold text-slate-700">
                      Belum ada data laporan audit yang tersedia.
                    </span>
                    <span className="text-xs text-slate-400">
                      Silakan klik &quot;+ Tambah Laporan Audit&quot; untuk membuat laporan baru.
                    </span>
                  </div>
                </td>
              </tr>
            )}
            {!isLoading &&
              items.map((item, idx) => (
                <LaporanAuditTableRow
                  key={item.id_laporan_audit}
                  item={item}
                  rowNumber={(currentPage - 1) * 5 + idx + 1}
                  isExportingId={isExportingId}
                  onNavigate={onNavigate}
                  onExportDocx={onExportDocx}
                  onDeleteClick={onDeleteClick}
                  formatTanggalIndo={formatTanggalIndo}
                />
              ))}
          </tbody>
        </table>
      </div>

      <LaporanAuditTablePagination
        itemCount={items.length}
        totalItems={totalItems}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
}
