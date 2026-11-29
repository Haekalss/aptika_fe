"use client";

import { Eye, Pencil, Trash2, Printer, FileDown, Building2, Calendar, User } from "lucide-react";
import { SmkiLaporanAudit } from "@/services/api";
import { LaporanAuditStatusBadge } from "./LaporanAuditStatusBadge";

interface Props {
  item: SmkiLaporanAudit;
  rowNumber: number;
  isExportingId: number | null;
  onNavigate: (path: string) => void;
  onExportDocx: (e: React.MouseEvent, item: SmkiLaporanAudit) => void;
  onDeleteClick: (item: SmkiLaporanAudit) => void;
  formatTanggalIndo: (dateStr?: string) => string;
}

export function LaporanAuditTableRow({
  item,
  rowNumber,
  isExportingId,
  onNavigate,
  onExportDocx,
  onDeleteClick,
  formatTanggalIndo,
}: Props) {
  return (
    <tr className="hover:bg-slate-50/60 transition-colors">
      <td className="py-4 px-4 text-center text-slate-500 font-medium">{rowNumber}</td>
      <td className="py-4 px-4 font-bold text-emerald-700">{item.nomor_laporan}</td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-2 font-medium text-slate-800">
          <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
          <span>{item.nama_unit_kerja || "-"}</span>
        </div>
      </td>
      <td className="py-4 px-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 font-medium text-slate-900">
            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{item.auditor || "-"}</span>
          </div>
          <div className="text-[11px] text-slate-500 pl-5">
            KE: {item.auditee || "-"}
          </div>
        </div>
      </td>
      <td className="py-4 px-4 text-slate-600">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{formatTanggalIndo(item.tanggal_audit)}</span>
        </div>
      </td>
      <td className="py-4 px-4 text-center">
        <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold text-sky-700 bg-sky-50 border border-sky-200">
          {item.kategori || "Kategori"}
        </span>
      </td>
      <td className="py-4 px-4 text-center">
        <LaporanAuditStatusBadge status={item.status} />
      </td>
      <td className="py-4 px-4 text-center">
        <div className="flex items-center justify-center gap-1.5">
          <button
            onClick={() => onNavigate(`/smki/laporan-audit/detail/${item.id_laporan_audit}`)}
            title="Lihat Detail"
            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate(`/smki/laporan-audit/edit/${item.id_laporan_audit}`)}
            title="Edit Laporan"
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-700 hover:bg-sky-50 transition"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate(`/smki/laporan-audit/print/${item.id_laporan_audit}`)}
            title="Cetak Dokumen Resmi FR-006"
            className="p-1.5 rounded-lg text-slate-400 hover:text-teal-700 hover:bg-teal-50 transition"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => onExportDocx(e, item)}
            disabled={isExportingId === item.id_laporan_audit}
            title="Unduh Word (.docx)"
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-700 hover:bg-blue-50 transition"
          >
            <FileDown
              className={`w-4 h-4 ${
                isExportingId === item.id_laporan_audit ? "animate-pulse" : ""
              }`}
            />
          </button>
          <button
            onClick={() => onDeleteClick(item)}
            title="Hapus Laporan"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
