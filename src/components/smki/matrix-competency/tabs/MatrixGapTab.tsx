import React from "react";
import { AlertTriangle, CheckCircle2, Wand2 } from "lucide-react";
import {
  MatrixDocument,
  MatrixEmployeeRow,
  standardForPeran,
  DEFAULT_KORDINATOR_LEVELS,
  DEFAULT_TEAM_TEKNIS_LEVELS,
} from "@/services/smki/matrixCompetencyService";
import { getGapBadgeCls, shortCompCode, fullCompTooltip } from "../matrixHelpers";

interface MatrixGapTabProps {
  unitTitle: string;
  onlyNegativeGap: boolean;
  setOnlyNegativeGap: React.Dispatch<React.SetStateAction<boolean>>;
  nGap: number;
  doc: MatrixDocument;
  gaps: Map<number, (number | null)[]>;
  employeesWithGap: number;
  generateTraining: () => void;
  displayEmployees: MatrixEmployeeRow[];
}

interface GapRowItemProps {
  emp: MatrixEmployeeRow;
  i: number;
  gapRow: (number | null)[];
  nGap: number;
  roleLevels: number[];
}

function formatGapText(g: number | null | undefined): string {
  if (g === null || g === undefined) return "—";
  return g > 0 ? `+${g}` : String(g);
}

function GapRowItem({ emp, i, gapRow, nGap, roleLevels }: GapRowItemProps) {
  const hasNegative = gapRow.some((g) => (g ?? 0) < 0);
  const peranCls = emp.peran === "Kordinator"
    ? "bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300"
    : "bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300";
  const rowCls = hasNegative
    ? "bg-rose-50/30 hover:bg-rose-50/60 dark:bg-rose-950/10 dark:hover:bg-rose-950/30"
    : "hover:bg-slate-50/70 dark:hover:bg-slate-800/40";

  return (
    <tr className={`transition ${rowCls}`}>
      <td className="sticky left-0 z-10 border-r border-slate-100 bg-white px-2 py-2 text-center text-xs font-bold text-slate-400 dark:border-slate-800 dark:bg-slate-900">
        {i + 1}
      </td>
      <td className="sticky left-10 z-10 border-r border-slate-100 bg-white px-4 py-2 font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
        {emp.nama || `Pegawai #${i + 1}`}
      </td>
      <td className="border-r border-slate-100 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-800 dark:text-slate-300">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${peranCls}`}>
          {emp.peran}
        </span>
      </td>
      {gapRow.slice(0, nGap).map((g, j) => {
        const actual = emp.levels[j] ?? 0;
        const target = roleLevels[j] ?? 0;
        const gapText = formatGapText(g);
        return (
          <td
            key={j}
            className="border-r border-slate-100 p-1 text-center font-mono text-xs dark:border-slate-800"
            title={`Aktual: Lv ${actual} | Target (${emp.peran}): Lv ${target} | Gap: ${gapText}`}
          >
            <span className={`inline-block w-8 rounded border py-1 text-center text-xs font-bold ${getGapBadgeCls(g)}`}>
              {gapText}
            </span>
          </td>
        );
      })}
      <td className="px-3 py-2 text-center">
        {hasNegative ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            <AlertTriangle size={11} /> Perlu Pelatihan
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
            <CheckCircle2 size={11} /> Sesuai Standar
          </span>
        )}
      </td>
    </tr>
  );
}

export default function MatrixGapTab({
  unitTitle,
  onlyNegativeGap,
  setOnlyNegativeGap,
  nGap,
  doc,
  gaps,
  employeesWithGap,
  generateTraining,
  displayEmployees,
}: MatrixGapTabProps) {
  const filteredEmployees = displayEmployees
    .map((emp, i) => ({ emp, i, gapRow: gaps.get(i) ?? [] }))
    .filter(({ gapRow }) => (onlyNegativeGap ? gapRow.some((g) => (g ?? 0) < 0) : true));

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/40 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Analisis Kesenjangan Kompetensi (Gap Analysis) — {unitTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Dihitung otomatis dari{" "}
            <strong>Level Pegawai − Level Standar Peran ({unitTitle})</strong>. Nilai negatif (<code className="font-mono text-rose-600">-1, -2</code>) menandakan kompetensi yang memerlukan pelatihan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={onlyNegativeGap}
              onChange={(e) => setOnlyNegativeGap(e.target.checked)}
              className="rounded text-rose-600 focus:ring-rose-500"
            />
            Hanya Pegawai dengan Gap Negatif
          </label>
          {employeesWithGap > 0 && (
            <button
              type="button"
              onClick={generateTraining}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-800"
            >
              <Wand2 size={13} /> Buat Usulan Training ({employeesWithGap})
            </button>
          )}
        </div>
      </div>

      <p className="border-b border-slate-100 px-5 pb-2 pt-2 text-[11px] text-slate-400 dark:border-slate-800 md:hidden">
        Geser tabel ke kanan untuk melihat semua kolom kompetensi.
      </p>
      <div className="max-h-[62vh] overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-left text-xs" aria-label="Hasil gap analisis kompetensi pegawai">
          <thead className="sticky top-0 z-20 bg-slate-100/95 text-slate-700 backdrop-blur-sm dark:bg-slate-800/95 dark:text-slate-200">
            <tr>
              <th scope="col" className="sticky left-0 z-30 w-10 border-b border-r border-slate-200 bg-slate-100 px-2 py-3 text-center font-extrabold dark:border-slate-700 dark:bg-slate-800">
                No
              </th>
              <th scope="col" className="sticky left-10 z-30 min-w-[200px] border-b border-r border-slate-200 bg-slate-100 px-4 py-3 font-extrabold dark:border-slate-700 dark:bg-slate-800">
                Nama Pegawai
              </th>
              <th scope="col" className="min-w-[120px] border-b border-r border-slate-200 px-3 py-3 font-extrabold dark:border-slate-700">
                Peran SMKI
              </th>
              {doc.competencies.slice(0, nGap).map((c, i) => (
                <th
                  key={i}
                  scope="col"
                  className="min-w-[80px] max-w-[100px] border-b border-r border-slate-200 px-2 py-3 text-center text-[11px] font-extrabold dark:border-slate-700"
                  title={fullCompTooltip(c, i)}
                >
                  <span className="font-mono text-emerald-800 dark:text-emerald-400">
                    {shortCompCode(c, i)}
                  </span>
                </th>
              ))}
              <th scope="col" className="w-24 border-b border-slate-200 px-3 py-3 text-center font-extrabold dark:border-slate-700">
                Status Gap
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredEmployees.map(({ emp, i, gapRow }) => {
              const defaultLevels = emp.peran === "Kordinator"
                ? DEFAULT_KORDINATOR_LEVELS
                : DEFAULT_TEAM_TEKNIS_LEVELS;
              const roleLevels = standardForPeran(doc.roles, emp.peran as any, doc.nama_unit_kerja) ?? defaultLevels;

              return (
                <GapRowItem
                  key={i}
                  emp={emp}
                  i={i}
                  gapRow={gapRow}
                  nGap={nGap}
                  roleLevels={roleLevels}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
