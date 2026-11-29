"use client";

import { Shield } from "lucide-react";
import TteSpecimen from "@/components/smki/TteSpecimen";
import { SmkiFormulirHardening, HardeningChecklistItem } from "@/services/api";
import {
  getCategoryIcon,
  getCategoryNumber,
  formatTanggalCetak,
} from "@/components/smki/hardening/hardeningHelpers";

function groupChecklists(checklists: HardeningChecklistItem[]) {
  const map = new Map<string, HardeningChecklistItem[]>();
  for (const it of checklists) {
    if (!map.has(it.kategori)) map.set(it.kategori, []);
    map.get(it.kategori)!.push(it);
  }
  return Array.from(map.entries())
    .map(([kategori, items]) => ({ kategori, catNumber: getCategoryNumber(kategori), items }))
    .sort((a, b) => a.catNumber - b.catNumber);
}

function PassFailBadge({ isPass }: { isPass: boolean }) {
  return (
    <div className="flex items-center justify-center gap-3 h-6 text-[11px] font-semibold">
      <span
        className={`inline-flex items-center gap-1.5 ${
          isPass ? "text-blue-700 dark:text-blue-400 font-bold" : "text-slate-400 dark:text-slate-500 font-normal"
        }`}
      >
        <span
          className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center text-[9px] ${
            isPass ? "bg-[#0b5cb5] text-white" : "border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
          }`}
        >
          {isPass && "✓"}
        </span>
        Pass
      </span>

      <span
        className={`inline-flex items-center gap-1.5 ${
          !isPass ? "text-red-600 dark:text-red-400 font-bold" : "text-slate-400 dark:text-slate-500 font-normal"
        }`}
      >
        <span
          className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center text-[9px] ${
            !isPass ? "bg-red-500 text-white" : "border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
          }`}
        >
          {!isPass && "✗"}
        </span>
        Fail
      </span>
    </div>
  );
}

export function HardeningDetailChecklistTable({
  selectedForm,
}: {
  selectedForm: SmkiFormulirHardening;
}) {
  const groups = selectedForm.checklists?.length
    ? groupChecklists(selectedForm.checklists)
    : [];

  return (
    <div className="lg:col-span-8 space-y-5">
      {/* Hardening Checklist Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-[#0b5cb5]" />
            <h4 className="text-[11px] font-extrabold tracking-wider uppercase text-slate-900 dark:text-white">
              HARDENING CHECKLIST
            </h4>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            Dokumen Ref: {selectedForm.no_dokumen}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0b5cb5] text-white text-[10px] font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3 w-10 text-center text-white">NO</th>
                <th className="py-2.5 px-4 text-white">ITEM PENGECEKAN HARDENING</th>
                <th className="py-2.5 px-4 w-36 text-center text-white">PASS / FAIL</th>
                <th className="py-2.5 px-4 w-44 text-white">KETERANGAN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {groups.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    Tidak ada data checklist.
                  </td>
                </tr>
              ) : (
                groups.map((grp) => (
                  <tr
                    key={grp.kategori}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-3 text-center align-top font-bold text-slate-500 dark:text-slate-400 text-xs">
                      {grp.catNumber}
                    </td>

                    <td className="py-3 px-4 align-top">
                      <div className="flex items-center gap-2 font-bold text-[11px] uppercase tracking-wider text-[#0b5cb5] dark:text-blue-400 mb-2">
                        {getCategoryIcon(grp.kategori)}
                        <span>{grp.kategori}</span>
                      </div>
                      <div className="space-y-2 pl-0.5">
                        {grp.items.map((sub, i) => (
                          <div
                            key={i}
                            className="text-xs text-slate-700 dark:text-slate-300 font-medium flex items-start gap-2 h-6"
                          >
                            <span className="text-slate-400 mt-0.5 text-xs">•</span>
                            <span className="truncate">{sub.item_pengecekan}</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="py-3 px-4 align-top">
                      <div className="h-5 mb-2" />
                      <div className="space-y-2">
                        {grp.items.map((sub, i) => (
                          <PassFailBadge key={i} isPass={sub.checklist === "Pass"} />
                        ))}
                      </div>
                    </td>

                    <td className="py-3 px-4 align-top">
                      <div className="h-5 mb-2" />
                      <div className="space-y-2">
                        {grp.items.map((sub, i) => (
                          <div
                            key={i}
                            className="h-6 flex items-center text-xs text-slate-500 dark:text-slate-400 italic"
                          >
                            {sub.keterangan || "-"}
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pengesahan Auditor */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
        <h4 className="text-[11px] font-extrabold tracking-wider text-slate-800 dark:text-white uppercase border-b border-slate-100 dark:border-slate-800 pb-2">
          PENGESAHAN AUDITOR
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          <div>
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-1">
              KOTA &amp; TANGGAL
            </span>
            <span className="font-semibold text-xs text-slate-900 dark:text-white">
              {selectedForm.kota || "Bandung"}, {formatTanggalCetak(selectedForm.tanggal_pengesahan || selectedForm.tanggal_check)}
            </span>
          </div>

          <div>
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-2">
              SPESIMEN PEMBUAT / AUDITOR
            </span>
            <div className="mt-1">
              <TteSpecimen
                nip={selectedForm.nip_auditor}
                nama={selectedForm.nama_auditor || "Tim IT Security SMKI"}
                width={280}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-slate-400 pt-1 px-1">
        <div className="flex items-center gap-4 font-semibold">
          <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
            <span className="w-2 h-2 rounded-full bg-[#0b5cb5]" />
            Lulus Hardening
          </span>
          <span className="flex items-center gap-1.5 text-red-500">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Perlu Perbaikan
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span>
            Terakhir diperbarui:{" "}
            {selectedForm.updated_at
              ? `${new Date(selectedForm.updated_at).toLocaleDateString("id-ID", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })} ${new Date(selectedForm.updated_at).toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })} WIB`
              : "-"}
          </span>
          <span>•</span>
          <span className="font-semibold text-slate-500 dark:text-slate-400">
            ISO/IEC 27001:2022 Compliant
          </span>
        </div>
      </div>
    </div>
  );
}
