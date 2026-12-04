import { Eye, Loader2, Pencil, Trash2 } from "lucide-react";
import type { SmkiFr002RisikoItem } from "@/services/api";

interface RiskRegisterTableProps {
  items: SmkiFr002RisikoItem[];
  isPending: boolean;
  isError: boolean;
  hasReference: boolean;
  onRefetch: () => void;
  onOpenHeader: () => void;
  onEdit: (item: SmkiFr002RisikoItem) => void;
  onDelete: (item: SmkiFr002RisikoItem) => void;
}

function CiaBadges({ ciaStr }: { ciaStr: string }) {
  const raw = (ciaStr || "").toUpperCase();
  const badges = ["C", "I", "A"].filter((char) => raw.includes(char));
  return (
    <div className="flex items-center gap-1.5 mt-1.5">
      {badges.map((char) => (
        <span
          key={char}
          className="inline-flex items-center justify-center h-5 w-5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300"
        >
          {char}
        </span>
      ))}
    </div>
  );
}

function ScoreBadge({ score, cat }: { score: number; cat: string }) {
  let color = "bg-emerald-600 text-white";
  if (score >= 25) color = "bg-rose-700 text-white";
  else if (score >= 16) color = "bg-red-600 text-white";
  else if (score >= 12) color = "bg-orange-500 text-white";
  else if (score >= 5) color = "bg-amber-500 text-white";

  return (
    <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${color}`}>
      {score} - {cat}
    </span>
  );
}

export default function RiskRegisterTable({
  items,
  isPending,
  isError,
  hasReference,
  onRefetch,
  onOpenHeader,
  onEdit,
  onDelete,
}: RiskRegisterTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Daftar Data Risiko</h2>
          <p className="text-xs text-slate-500 mt-0.5">Menampilkan {items.length} record aktif</p>
        </div>
        <button
          onClick={onOpenHeader}
          className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
        >
          <Eye className="h-4 w-4" />
          <span>Preview dokumen resmi</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 uppercase tracking-wider text-[11px] font-bold text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3.5 w-12 text-center">NO</th>
              <th className="px-4 py-3.5 min-w-[200px]">KATEGORI & NAMA ASET / LAYANAN</th>
              <th className="px-4 py-3.5 min-w-[260px]">KERAWANAN & ANCAMAN (CIA)</th>
              <th className="px-4 py-3.5 min-w-[140px] text-center">INHERENT RISK (L &times; I)</th>
              <th className="px-4 py-3.5 min-w-[260px]">EXISTING CONTROL & ISO 27001</th>
              <th className="px-4 py-3.5 min-w-[140px] text-center">CURRENT RISK (L &times; I)</th>
              <th className="px-4 py-3.5 min-w-[100px] text-center">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isPending ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                    <span>Memuat data Risk Register FR-002...</span>
                  </div>
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-rose-700">
                  <p role="alert">Gagal memuat data Risk Register.</p>
                  <button type="button" className="mt-2 font-semibold underline" onClick={onRefetch}>
                    Coba lagi
                  </button>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  Belum ada data risiko pada kategori ini.
                </td>
              </tr>
            ) : (
              items.map((item, index) => (
                <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                  <td className="px-4 py-4 text-center font-bold text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-block rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 mb-1">
                      {item.kode_kategori}. {item.kategori_aset?.nama_kategori_aset?.split("(")[0] || item.kode_kategori}
                    </span>
                    <div className="font-bold text-slate-800 dark:text-slate-100">{item.nama_aset_proses}</div>
                  </td>
                  <td className="px-4 py-4 space-y-1">
                    <p className="text-slate-600 dark:text-slate-300 font-medium line-clamp-2">
                      {item.kerawanan_vulnerability || "-"}
                    </p>
                    <p className="text-slate-500 text-[11px] line-clamp-1">{item.ancaman_threat || "-"}</p>
                    <CiaBadges ciaStr={item.kategori_cia} />
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className="text-[11px] text-slate-500 block mb-1">
                      L: <strong>{item.inherent_likelihood}</strong> &times; I: <strong>{item.inherent_impact}</strong>
                    </span>
                    <ScoreBadge score={item.inherent_score} cat={item.inherent_kategori} />
                  </td>
                  <td className="px-4 py-4 space-y-1">
                    <p className="text-slate-600 dark:text-slate-300 line-clamp-2">{item.existing_control || "-"}</p>
                    {item.kontrol_annex_iso && (
                      <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                        <span className="truncate max-w-[220px]">{item.kontrol_annex_iso}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className="text-[11px] text-slate-500 block mb-1">
                      L: <strong>{item.current_likelihood}</strong> &times; I: <strong>{item.current_impact}</strong>
                    </span>
                    <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 text-white">
                      {item.current_score} - {item.current_kategori}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        disabled={!hasReference}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800 transition disabled:opacity-50"
                        title="Edit Data Risiko"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition"
                        title="Hapus Risiko"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
