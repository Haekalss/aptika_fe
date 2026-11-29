"use client";

import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { MatrixDocument, DEFAULT_COMPETENCIES } from "@/services/smki/matrixCompetencyService";

interface MatrixDokumenTabProps {
  doc: MatrixDocument;
  resizeComps: (next: string[]) => void;
  setComp: (i: number, v: string) => void;
}

export default function MatrixDokumenTab({
  doc,
  resizeComps,
  setComp,
}: MatrixDokumenTabProps) {
  return (
<section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Daftar Kolom Kompetensi K-006 ({doc.competencies.length} Kolom)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Secara default menggunakan kode <code className="font-mono">K-01</code> s.d.{" "}
                  <code className="font-mono">K-16</code> yang otomatis dikonversi menjadi judul vertikal K-006 saat diekspor ke Excel. Anda juga dapat mengisi nama kompetensi spesifik.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => resizeComps(DEFAULT_COMPETENCIES)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <RotateCcw size={13} /> Reset K-01..K-16
                </button>
                <button
                  type="button"
                  onClick={() =>
                    resizeComps([
                      ...doc.competencies,
                      `K-${String(doc.competencies.length + 1).padStart(2, "0")}`,
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <Plus size={14} /> Tambah Kolom
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4">
              {doc.competencies.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-2.5 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <span className="flex h-6 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-100 font-mono text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {i + 1}
                  </span>
                  <input
                    value={c}
                    aria-label={`Nama kompetensi kolom ${i + 1}`}
                    onChange={(e) => setComp(i, e.target.value)}
                    maxLength={120}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    disabled={doc.competencies.length <= 1}
                    onClick={() =>
                      resizeComps(doc.competencies.filter((_, x) => x !== i))
                    }
                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                    title="Hapus kolom"
                    aria-label={`Hapus kolom kompetensi ${i + 1}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </section>
  );
}
