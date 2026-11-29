"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { SmkiNotulenPesertaItem } from "@/services/api";

interface NotulenPesertaSectionProps {
  pesertas: SmkiNotulenPesertaItem[];
  pegawaiList: any[];
  onAddPeserta: () => void;
  onRemovePeserta: (index: number) => void;
  onPesertaChange: (index: number, field: "nama" | "jabatan" | "pegawai_id", val: any) => void;
  onSelectPegawaiForPeserta: (index: number, pegId: string) => void;
}

export function NotulenPesertaSection({
  pesertas,
  pegawaiList,
  onAddPeserta,
  onRemovePeserta,
  onPesertaChange,
  onSelectPegawaiForPeserta,
}: NotulenPesertaSectionProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Peserta Rapat
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Kelola peserta yang hadir beserta jabatannya.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddPeserta}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 rounded-xl transition-all"
        >
          <Plus size={14} />
          <span>Tambah Peserta</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/75 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold">
              <th className="py-2.5 px-3 w-12 text-center">NO</th>
              <th className="py-2.5 px-3">PILIH DARI MASTER PEGAWAI</th>
              <th className="py-2.5 px-3">NAMA PESERTA *</th>
              <th className="py-2.5 px-3">JABATAN *</th>
              <th className="py-2.5 px-3 w-16 text-center">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {pesertas.map((p, idx) => (
              <tr key={idx} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 text-center text-slate-400 font-bold">{idx + 1}</td>
                <td className="py-2.5 px-3 w-64">
                  <select
                    value={p.pegawai_id || ""}
                    onChange={(e) => onSelectPegawaiForPeserta(idx, e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50/50 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <option value="">-- Pilih Pegawai --</option>
                    {pegawaiList.map((peg) => (
                      <option key={peg.id} value={peg.id}>
                        {peg.nama} ({peg.jabatan || "-"})
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-2.5 px-3">
                  <input
                    type="text"
                    required
                    placeholder="Nama lengkap peserta"
                    value={p.nama}
                    onChange={(e) => onPesertaChange(idx, "nama", e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                </td>
                <td className="py-2.5 px-3">
                  <input
                    type="text"
                    required
                    placeholder="Jabatan"
                    value={p.jabatan}
                    onChange={(e) => onPesertaChange(idx, "jabatan", e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                </td>
                <td className="py-2.5 px-3 text-center">
                  <button
                    type="button"
                    onClick={() => onRemovePeserta(idx)}
                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                    title="Hapus Baris"
                  >
                    <Trash2 size={15} />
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
