"use client";

import React from "react";
import { SmkiNotulenAgendaItem } from "@/services/api";

interface NotulenOutcomesSectionProps {
  agendas: SmkiNotulenAgendaItem[];
  availablePics: string[];
  onChangeAgenda: (index: number, field: keyof SmkiNotulenAgendaItem, value: string) => void;
}

export function NotulenOutcomesSection({
  agendas,
  availablePics,
  onChangeAgenda,
}: NotulenOutcomesSectionProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Pembahasan &amp; Tindak Lanjut
          </h2>
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
            {agendas.length} Item Pembahasan
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Lengkapi hasil pembahasan (Outcomes), tindakan nyata (Actions/Output), PIC pelaksana (otomatis dari peserta), dan target penyelesaian untuk setiap agenda.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {agendas.map((agenda, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 transition-all hover:border-slate-300 dark:hover:border-slate-700"
          >
            <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-200/60 dark:border-slate-700/60">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                  {agenda.nomor_agenda}
                </span>
                <span className="font-bold text-sm text-slate-800 dark:text-white">
                  {agenda.agenda_item || `Agenda ${agenda.nomor_agenda}`}
                </span>
              </div>

              {agenda.clause_iso && (
                <span className="px-2.5 py-1 text-[11px] font-mono font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-md">
                  Klausul {agenda.clause_iso}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs mb-3">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                  PIC Pelaksana (Pilih dari Peserta)
                </label>
                <select
                  value={agenda.pic || ""}
                  onChange={(e) => onChangeAgenda(idx, "pic", e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  <option value="">-- Pilih PIC dari Peserta Rapat --</option>
                  {availablePics.map((name, pIdx) => (
                    <option key={pIdx} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                  Target Tanggal Penyelesaian
                </label>
                <input
                  type="date"
                  value={agenda.tgl_penyelesaian || ""}
                  onChange={(e) => onChangeAgenda(idx, "tgl_penyelesaian", e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Outcomes (Hasil Evaluasi / Keputusan Rapat)
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Dua tindakan selesai; pembaruan daftar aset masih berjalan..."
                  value={agenda.outcomes || ""}
                  onChange={(e) => onChangeAgenda(idx, "outcomes", e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Actions / Output to be Taken (Tindakan Lanjut)
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Lengkapi daftar aset dan bukti verifikasi pemilik aset..."
                  value={agenda.actions_output || ""}
                  onChange={(e) => onChangeAgenda(idx, "actions_output", e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
