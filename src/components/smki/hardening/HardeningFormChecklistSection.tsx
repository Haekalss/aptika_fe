"use client";

import React, { Fragment } from "react";
import { Shield, ShieldAlert, Check, Info } from "lucide-react";
import { HardeningChecklistItem } from "@/services/api";
import {
  getCategoryIcon,
  getCategoryNumber,
} from "@/components/smki/hardening/hardeningHelpers";

interface Props {
  checklists: HardeningChecklistItem[];
  onStatusChange: (index: number, status: "Pass" | "Fail") => void;
  onNoteChange: (index: number, note: string) => void;
}

export function HardeningFormChecklistSection({
  checklists,
  onStatusChange,
  onNoteChange,
}: Props) {
  const passCount = checklists.filter((c) => c.checklist === "Pass").length;
  const totalCheck = checklists.length;
  const passPct = totalCheck > 0 ? Math.round((passCount / totalCheck) * 100) : 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-[11px] font-extrabold tracking-wider text-[#0f2540] dark:text-blue-400 uppercase flex items-center gap-2">
              <Shield size={13} />
              HARDENING CHECKLIST
            </h4>
            <p className="text-[10px] text-slate-400 mt-0.5 font-semibold tracking-wider">
              STANDAR ISO/IEC 27001:2022 · A.8 Technological Controls
            </p>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
              {passCount} / {totalCheck} Pass
            </div>
            {totalCheck > 0 && (
              <div className={`text-sm font-extrabold ${passPct >= 90 ? "text-emerald-600" : "text-amber-600"}`}>
                {passPct}%
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#0f2540] text-white text-[10px] font-bold uppercase tracking-wider">
              <th className="py-2.5 px-3 w-10 text-center text-white">NO</th>
              <th className="py-2.5 px-4 text-white">ITEM PENGECEKAN HARDENING</th>
              <th className="py-2.5 px-3 w-32 text-center text-white">PASS / FAIL</th>
              <th className="py-2.5 px-4 w-64 text-white">KETERANGAN / OBSERVASI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {checklists.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6 text-center text-slate-400 text-xs">
                  <ShieldAlert size={24} className="mx-auto mb-2 text-slate-300" />
                  <p>Belum ada item checklist.</p>
                </td>
              </tr>
            ) : (
              checklists.map((check, idx) => {
                const isNewCategory = idx === 0 || checklists[idx - 1].kategori !== check.kategori;
                return (
                  <Fragment key={idx}>
                    {isNewCategory && (
                      <tr className="bg-slate-100/80 dark:bg-slate-800/80 border-t-2 border-slate-200 dark:border-slate-700">
                        <td className="py-2 px-3 text-center font-bold text-[#0f2540] dark:text-blue-300 text-xs">
                          {getCategoryNumber(check.kategori)}
                        </td>
                        <td colSpan={3} className="py-2 px-4">
                          <div className="flex items-center gap-2 font-extrabold tracking-wider uppercase text-[#0f2540] dark:text-white text-xs">
                            {getCategoryIcon(check.kategori)}
                            <span>{check.kategori}</span>
                          </div>
                        </td>
                      </tr>
                    )}

                    <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-2.5 px-3 text-center text-slate-300 dark:text-slate-600 text-[10px]">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-4">
                        <span className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                          {check.item_pengecekan}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 align-middle">
                        <div className="flex flex-col gap-1.5 items-start justify-center pl-2">
                          <label
                            onClick={() => onStatusChange(idx, "Pass")}
                            className="flex items-center gap-2 cursor-pointer select-none text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-600"
                          >
                            <div
                              className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-all ${
                                check.checklist === "Pass"
                                  ? "bg-emerald-600 border-emerald-600 text-white"
                                  : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                              }`}
                            >
                              {check.checklist === "Pass" && <Check size={11} strokeWidth={3} />}
                            </div>
                            <span>Pass</span>
                          </label>

                          <label
                            onClick={() => onStatusChange(idx, "Fail")}
                            className="flex items-center gap-2 cursor-pointer select-none text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:text-red-600"
                          >
                            <div
                              className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-all ${
                                check.checklist === "Fail"
                                  ? "bg-red-600 border-red-600 text-white"
                                  : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                              }`}
                            >
                              {check.checklist === "Fail" && <Check size={11} strokeWidth={3} />}
                            </div>
                            <span>Fail</span>
                          </label>
                        </div>
                      </td>
                      <td className="py-2.5 px-4">
                        <input
                          type="text"
                          value={check.keterangan || ""}
                          onChange={(e) => onNoteChange(idx, e.target.value)}
                          placeholder="Keterangan / Observasi..."
                          className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                        />
                      </td>
                    </tr>
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 flex items-center gap-2 text-[10px] text-slate-400">
        <Info size={12} className="flex-shrink-0" />
        <span>
          Referensi: ISO/IEC 27001:2022 Annex A — A.8.8 Management of technical vulnerabilities · A.8.19 Installation of software on operational systems
        </span>
      </div>
    </div>
  );
}
