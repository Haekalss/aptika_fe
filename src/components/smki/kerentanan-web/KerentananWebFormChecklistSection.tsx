"use client";

import React, { Fragment } from "react";
import { ShieldCheck } from "lucide-react";
import { CheckboxStatus, KerentananWebChecklistItem } from "@/services/api";
import { computeChecklistSummary } from "./kerentananWebUtils";

interface Props {
  items: KerentananWebChecklistItem[];
  onStatusChange: (index: number, status: CheckboxStatus) => void;
  onNoteChange: (index: number, note: string) => void;
  onBulkStatus: (status: CheckboxStatus) => void;
}

const CHECKBOX_OPTIONS: CheckboxStatus[] = ["Done", "Not Done", "N/A"];

export function KerentananWebFormChecklistSection({
  items,
  onStatusChange,
  onNoteChange,
  onBulkStatus,
}: Props) {
  const summary = computeChecklistSummary(items);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-[11px] font-extrabold tracking-wider text-[#0f2540] dark:text-violet-400 uppercase flex items-center gap-2">
            <ShieldCheck size={14} />
            CHECKLIST KERENTANAN APLIKASI WEB ({summary.total} AKTIVITAS)
          </h4>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            {summary.done} Done · {summary.notDone} Not Done · {summary.na} N/A · Kepatuhan:{" "}
            <strong className="text-violet-600 dark:text-violet-300">{summary.rate}%</strong>
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[10px]">
          <span className="text-slate-400 font-semibold mr-1">Set Semua:</span>
          {CHECKBOX_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onBulkStatus(opt)}
              className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-violet-50 dark:hover:bg-violet-950/50 font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#0f2540] text-white text-[10px] font-bold uppercase tracking-wider">
              <th className="py-2.5 px-3 w-12 text-center">NO</th>
              <th className="py-2.5 px-3 min-w-[200px]">CHECKBOX</th>
              <th className="py-2.5 px-4">AKTIVITAS &amp; CATATAN</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item, idx) => {
              const prev = idx > 0 ? items[idx - 1] : null;
              const isNewCat = !prev || prev.no_kategori !== item.no_kategori;
              const isNewSub = Boolean(item.sub_kategori) && (!prev || prev.sub_kategori !== item.sub_kategori || isNewCat);

              return (
                <Fragment key={item.urutan ?? idx}>
                  {isNewCat && (
                    <tr className="bg-violet-50/80 dark:bg-violet-950/40 border-t-2 border-violet-200/70 dark:border-violet-800/60">
                      <td className="py-2 px-3 text-center font-extrabold text-violet-700 dark:text-violet-300">
                        {item.no_kategori}.
                      </td>
                      <td colSpan={2} className="py-2 px-4 font-extrabold text-slate-800 dark:text-white uppercase text-[11px]">
                        {item.jenis_kerentanan}
                      </td>
                    </tr>
                  )}
                  {isNewSub && (
                    <tr className="bg-slate-100/80 dark:bg-slate-800/70">
                      <td />
                      <td colSpan={2} className="py-1.5 px-4 text-[11px] font-bold text-slate-700 dark:text-slate-200 italic">
                        Sub-kategori: {item.sub_kategori}
                      </td>
                    </tr>
                  )}
                  <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 text-center text-[10px] text-slate-400 align-top">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 align-top">
                      <div className="flex items-center gap-2 flex-wrap">
                        {CHECKBOX_OPTIONS.map((opt) => {
                          const active = item.status_checkbox === opt;
                          const activeCls =
                            opt === "Done"
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : opt === "N/A"
                                ? "bg-slate-600 text-white border-slate-600"
                                : "bg-rose-600 text-white border-rose-600";
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => onStatusChange(idx, opt)}
                              className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-all cursor-pointer ${
                                active
                                  ? activeCls
                                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-violet-400"
                              }`}
                            >
                              {active ? "☒" : "☐"} {opt}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 space-y-1.5">
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{item.aktivitas}</p>
                      <input
                        type="text"
                        value={item.keterangan || ""}
                        onChange={(e) => onNoteChange(idx, e.target.value)}
                        placeholder="Catatan / bukti temuan (opsional)..."
                        className="w-full px-2.5 py-1 text-[11px] rounded-md bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                      />
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
