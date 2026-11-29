import { Eye, Pencil, Trash2, FileDown, Loader2 } from "lucide-react";
import { LaporanAuditTahunanData } from "@/services/api";
import { StatusBadge } from "../atoms/StatusBadge";

interface LaporanTahunanTableProps {
  items: LaporanAuditTahunanData[];
  isLoading: boolean;
  isAdmin: boolean;
  exportingId: number | null;
  deletingId: number | null;
  onOpenDetail: (item: LaporanAuditTahunanData) => void;
  onExport: (id: number, tahun: number | string) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export function LaporanTahunanTable({
  items,
  isLoading,
  isAdmin,
  exportingId,
  deletingId,
  onOpenDetail,
  onExport,
  onEdit,
  onDelete,
}: LaporanTahunanTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
            <th className="py-3 px-5">No. Dokumen</th>
            <th className="py-3 px-5 text-center">Tahun</th>
            <th className="py-3 px-5">Tim Auditor</th>
            <th className="py-3 px-5 text-center">Tanggal Berlaku</th>
            <th className="py-3 px-5 text-center">Status</th>
            <th className="py-3 px-5 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {isLoading ? (
            <tr>
              <td colSpan={6} className="py-12 text-center text-slate-500">
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                  <span>Memuat formulir audit internal...</span>
                </div>
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-12 text-center text-slate-400">
                Tidak ada formulir audit tahunan ditemukan.
              </td>
            </tr>
          ) : (
            items.map((item) => {
              const lead = item.tim_auditor?.find((t) => t.peran === "Lead Auditor");
              const objCount = item.objek_audit?.length || 0;

              return (
                <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-4 px-5">
                    <div className="font-bold text-emerald-700">{item.no_dokumen}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {objCount} objek audit • Revisi: {item.no_revisi}
                    </div>
                  </td>
                  <td className="py-4 px-5 text-center font-bold text-slate-700">
                    {item.tahun_smki}
                  </td>
                  <td className="py-4 px-5">
                    <div className="font-semibold text-slate-800">
                      {lead ? lead.nama_auditor : item.tim_auditor?.[0]?.nama_auditor || "-"}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Penyusun: {item.disusun_oleh || "-"}
                    </div>
                  </td>
                  <td className="py-4 px-5 text-center text-slate-600 font-medium">
                    {item.tanggal_berlaku}
                  </td>
                  <td className="py-4 px-5 text-center">
                    <StatusBadge status={item.status || "Draft"} />
                  </td>
                  <td className="py-4 px-5 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => onOpenDetail(item)}
                        title="Lihat Detail & Jadwal Lengkap"
                        className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-800 rounded transition"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onExport(item.id!, item.tahun_smki)}
                        disabled={exportingId === item.id}
                        title="Export Formulir DOCX (FR-008)"
                        className="p-1.5 hover:bg-emerald-50 text-emerald-700 hover:text-emerald-800 rounded transition"
                      >
                        {exportingId === item.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                        ) : (
                          <FileDown className="w-4 h-4" />
                        )}
                      </button>

                      {isAdmin && (
                        <>
                          <button
                            onClick={() => onEdit(item.id!)}
                            title="Edit Formulir"
                            className="p-1.5 hover:bg-amber-50 text-amber-700 hover:text-amber-800 rounded transition"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onDelete(item.id!)}
                            disabled={deletingId === item.id}
                            title="Hapus Formulir"
                            className="p-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded transition"
                          >
                            {deletingId === item.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
