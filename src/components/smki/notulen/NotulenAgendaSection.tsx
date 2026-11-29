"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";

export interface NotulenAgendaItem {
  nomor_agenda: number;
  agenda_item: string;
  clause_iso?: string;
  outcomes?: string;
  actions_output?: string;
  pic?: string;
  tgl_penyelesaian?: string;
}

interface NotulenAgendaSectionProps {
  agendas: NotulenAgendaItem[];
  masterAgendasTemplate: { nomor_agenda: number; agenda_item: string; clause_iso?: string }[];
  onAddAgenda: () => void;
  onRemoveAgenda: (idx: number) => void;
  onChangeAgenda: (idx: number, field: any, value: string) => void;
  onSelectPredefinedAgenda: (idx: number, value: string) => void;
}

export function NotulenAgendaSection({
  agendas,
  masterAgendasTemplate,
  onAddAgenda,
  onRemoveAgenda,
  onChangeAgenda,
  onSelectPredefinedAgenda,
}: NotulenAgendaSectionProps) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-800 dark:text-white">Agenda & Pembahasan Rapat</h2>
          <p className="text-[11px] text-slate-400">Standar ISO 27001 Clause 9.3 Management Review</p>
        </div>
        <button
          type="button"
          onClick={onAddAgenda}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
        >
          <Plus size={14} /> Tambah Agenda
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-3 w-12 text-center">NO</th>
              <th className="py-2.5 px-3 w-56">TEMPLATE STANDAR</th>
              <th className="py-2.5 px-3">JUDUL AGENDA *</th>
              <th className="py-2.5 px-3 w-28 text-center">KLAUSUL</th>
              <th className="py-2.5 px-3 w-16 text-center">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {agendas.map((ag, idx) => (
              <tr key={idx} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 text-center text-slate-400 font-bold">{idx + 1}</td>
                <td className="py-2.5 px-3">
                  <select
                    value={masterAgendasTemplate.some((m) => m.agenda_item === ag.agenda_item) ? ag.agenda_item : ""}
                    onChange={(e) => e.target.value && onSelectPredefinedAgenda(idx, e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50/50 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <option value="">-- Pilih Template Standar --</option>
                    {masterAgendasTemplate.map((tmpl) => (
                      <option key={tmpl.nomor_agenda} value={tmpl.agenda_item}>
                        {tmpl.nomor_agenda}. {tmpl.agenda_item} ({tmpl.clause_iso || "Clause 9.3"})
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-2.5 px-3">
                  <input
                    type="text"
                    required
                    value={ag.agenda_item}
                    onChange={(e) => onChangeAgenda(idx, "agenda_item", e.target.value)}
                    placeholder="Judul agenda pembahasan..."
                    className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                </td>
                <td className="py-2.5 px-3">
                  <input
                    type="text"
                    value={ag.clause_iso}
                    onChange={(e) => onChangeAgenda(idx, "clause_iso", e.target.value)}
                    className="w-full px-2 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-center bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                </td>
                <td className="py-2.5 px-3 text-center">
                  <button
                    type="button"
                    onClick={() => onRemoveAgenda(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
