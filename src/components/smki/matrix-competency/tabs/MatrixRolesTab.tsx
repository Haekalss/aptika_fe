import React, { Fragment } from "react";
import { Building2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { MatrixDocument, MatrixRoleRow } from "@/services/smki/matrixCompetencyService";
import { getLevelSelectCls, shortCompCode, fullCompTooltip } from "../matrixHelpers";

export type RoleGroup = { unit: string; items: { row: MatrixRoleRow; index: number }[] };

const LEVEL_OPTIONS = [0, 1, 2, 3, 4];

interface MatrixRolesTabProps {
  doc: MatrixDocument;
  nRoles: number;
  roleSearch: string;
  setRoleSearch: (s: string) => void;
  resetStandardRoles: () => void;
  addUnitGroup: () => void;
  filteredRoleGroups: RoleGroup[];
  updateUnitNameInGroup: (oldUnit: string, newUnit: string) => void;
  setUnitToDelete: (unitName: string | null) => void;
  updateRole: (i: number, patch: Partial<MatrixRoleRow>) => void;
  setComp: (i: number, v: string) => void;
}

interface RoleGroupHeaderProps {
  unit: string;
  nRoles: number;
  canDelete: boolean;
  onUpdateUnitName: (oldUnit: string, newUnit: string) => void;
  onDeleteUnit: (unit: string) => void;
}

function RoleGroupHeader({ unit, nRoles, canDelete, onUpdateUnitName, onDeleteUnit }: RoleGroupHeaderProps) {
  return (
    <tr className="bg-emerald-50/50 dark:bg-emerald-950/20">
      <td
        colSpan={nRoles + 3}
        className="border-b border-t border-emerald-200/80 px-4 py-2 font-bold text-emerald-900 dark:border-emerald-900/60 dark:text-emerald-300"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 size={14} className="text-emerald-700" />
            <input
              value={unit}
              aria-label={`Nama bidang ${unit}`}
              onChange={(e) => onUpdateUnitName(unit, e.target.value)}
              placeholder="Nama Bidang..."
              className="min-w-[240px] rounded-lg border border-emerald-200 bg-white px-2 py-1 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <span className="text-[11px] font-normal text-slate-400">
              (Kordinator &amp; Team Teknis)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onDeleteUnit(unit)}
            disabled={!canDelete}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-30 dark:hover:bg-rose-950/40"
            title="Hapus bidang ini dari matriks peran"
          >
            <Trash2 size={12} /> Hapus Bidang
          </button>
        </div>
      </td>
    </tr>
  );
}

interface RoleRowItemProps {
  roleIdx: number;
  row: MatrixRoleRow;
  unit: string;
  nRoles: number;
  competencies: string[];
  onUpdateRole: (i: number, patch: Partial<MatrixRoleRow>) => void;
}

function RoleRowItem({ roleIdx, row, unit, nRoles, competencies, onUpdateRole }: RoleRowItemProps) {
  const peranCls = row.peran === "Kordinator"
    ? "bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300"
    : "bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300";

  return (
    <tr className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
      <td className="sticky left-0 z-10 border-r border-slate-100 bg-white px-2 py-2 text-center text-xs font-bold text-slate-400 dark:border-slate-800 dark:bg-slate-900">
        {roleIdx + 1}
      </td>
      <td className="sticky left-10 z-10 border-r border-slate-100 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${peranCls}`}>
            {row.peran}
          </span>
          <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
            {row.peran}
          </span>
        </div>
      </td>
      {competencies.slice(0, nRoles).map((_, cIdx) => {
        const val = row.levels[cIdx] ?? 0;
        return (
          <td key={cIdx} className="border-r border-slate-100 p-1 text-center dark:border-slate-800">
            <select
              value={val}
              aria-label={`Level ${row.peran} ${unit} kompetensi ${cIdx + 1}`}
              onChange={(e) => {
                const next = [...row.levels];
                next[cIdx] = Number(e.target.value);
                onUpdateRole(roleIdx, { levels: next });
              }}
              className={`w-full rounded-md border px-1.5 py-1 text-center text-xs font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${getLevelSelectCls(val)}`}
            >
              {LEVEL_OPTIONS.map((o) => (
                <option key={o} value={o} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                  {o}
                </option>
              ))}
            </select>
          </td>
        );
      })}
      <td className="border-l border-slate-100 px-2 text-center text-[11px] text-slate-400 dark:border-slate-800">
        —
      </td>
    </tr>
  );
}

export default function MatrixRolesTab({
  doc,
  nRoles,
  roleSearch,
  setRoleSearch,
  resetStandardRoles,
  addUnitGroup,
  filteredRoleGroups,
  updateUnitNameInGroup,
  setUnitToDelete,
  updateRole,
  setComp,
}: MatrixRolesTabProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/40 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Standar Kompetensi Peran per Bidang SMKI
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Nilai target level kompetensi (<code className="font-mono">0–4</code>) untuk peran{" "}
            <strong>Kordinator</strong> dan <strong>Team Teknis</strong> pada setiap Bidang ({nRoles} kompetensi).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={roleSearch}
            onChange={(e) => setRoleSearch(e.target.value)}
            placeholder="Cari bidang SMKI..."
            className="w-48 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="button"
            onClick={resetStandardRoles}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw size={13} /> Reset Default 7 Bidang
          </button>
          <button
            type="button"
            onClick={addUnitGroup}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-800"
          >
            <Plus size={14} /> Tambah Bidang
          </button>
        </div>
      </div>

      <p className="border-b border-slate-100 px-5 pb-2 pt-2 text-[11px] text-slate-400 dark:border-slate-800 md:hidden">
        Geser tabel ke kanan untuk melihat semua kolom kompetensi.
      </p>
      <div className="max-h-[62vh] overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-left text-xs" aria-label="Standar kompetensi peran per bidang">
          <thead className="sticky top-0 z-20 bg-slate-100/95 text-slate-700 backdrop-blur-sm dark:bg-slate-800/95 dark:text-slate-200">
            <tr>
              <th scope="col" className="sticky left-0 z-30 w-10 border-b border-r border-slate-200 bg-slate-100 px-2 py-3 text-center font-extrabold dark:border-slate-700 dark:bg-slate-800">
                No
              </th>
              <th scope="col" className="sticky left-10 z-30 min-w-[210px] border-b border-r border-slate-200 bg-slate-100 px-4 py-3 font-extrabold dark:border-slate-700 dark:bg-slate-800">
                Bidang SMKI / Peran
              </th>
              {doc.competencies.slice(0, nRoles).map((c, i) => (
                <th
                  key={i}
                  scope="col"
                  className="min-w-[96px] max-w-[120px] border-b border-r border-slate-200 px-2 py-2 text-center text-[11px] font-extrabold dark:border-slate-700"
                  title={fullCompTooltip(c, i)}
                >
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="font-mono text-emerald-800 dark:text-emerald-400">
                      {shortCompCode(c, i)}
                    </span>
                    <input
                      value={c}
                      aria-label={`Nama kompetensi kolom ${i + 1}`}
                      onChange={(e) => setComp(i, e.target.value)}
                      placeholder={`K-${String(i + 1).padStart(2, "0")}`}
                      className="w-full truncate rounded border border-transparent bg-transparent px-1 py-0.5 text-center text-[10px] font-medium text-slate-600 focus:border-emerald-500 focus:bg-white focus:outline-none dark:text-slate-300 dark:focus:bg-slate-800"
                    />
                  </div>
                </th>
              ))}
              <th scope="col" className="w-12 border-b border-slate-200 px-2 py-3 text-center font-extrabold dark:border-slate-700">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredRoleGroups.map((g) => (
              <Fragment key={g.unit}>
                <RoleGroupHeader
                  unit={g.unit}
                  nRoles={nRoles}
                  canDelete={filteredRoleGroups.length > 1}
                  onUpdateUnitName={updateUnitNameInGroup}
                  onDeleteUnit={setUnitToDelete}
                />
                {g.items.map(({ row, index: roleIdx }) => (
                  <RoleRowItem
                    key={roleIdx}
                    roleIdx={roleIdx}
                    row={row}
                    unit={g.unit}
                    nRoles={nRoles}
                    competencies={doc.competencies}
                    onUpdateRole={updateRole}
                  />
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
