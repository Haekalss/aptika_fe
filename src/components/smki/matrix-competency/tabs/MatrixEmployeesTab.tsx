import React from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { MatrixDocument, MatrixEmployeeRow, MatrixLookup } from "@/services/smki/matrixCompetencyService";
import { getLevelSelectCls, shortCompCode, fullCompTooltip } from "../matrixHelpers";

const LEVEL_OPTIONS = [0, 1, 2, 3, 4];

interface MatrixEmployeesTabProps {
  unitTitle: string;
  resetDefaultEmployees: () => void;
  addEmployee: () => void;
  nEmp: number;
  doc: MatrixDocument;
  setDoc: React.Dispatch<React.SetStateAction<MatrixDocument | null>>;
  displayEmployees: MatrixEmployeeRow[];
  lookup: MatrixLookup | null;
  pickPegawai: (i: number, asetId: string) => void;
  updateEmp: (i: number, patch: Partial<MatrixEmployeeRow>) => void;
  setComp: (i: number, v: string) => void;
}

interface EmployeeRowProps {
  emp: MatrixEmployeeRow;
  i: number;
  nEmp: number;
  canDelete: boolean;
  competencies: string[];
  lookup: MatrixLookup | null;
  onPickPegawai: (i: number, asetId: string) => void;
  onUpdateEmp: (i: number, patch: Partial<MatrixEmployeeRow>) => void;
  onDeleteEmp: (i: number, name: string) => void;
}

function EmployeeRow({
  emp,
  i,
  nEmp,
  canDelete,
  competencies,
  lookup,
  onPickPegawai,
  onUpdateEmp,
  onDeleteEmp,
}: EmployeeRowProps) {
  const peranCls = emp.peran === "Kordinator"
    ? "border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-900/60 dark:bg-purple-950/50 dark:text-purple-300"
    : "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300";

  return (
    <tr className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
      <td className="sticky left-0 z-10 border-r border-slate-100 bg-white px-2 py-2 text-center text-xs font-bold text-slate-400 dark:border-slate-800 dark:bg-slate-900">
        {i + 1}
      </td>
      <td className="sticky left-10 z-10 border-r border-slate-100 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-1">
          <select
            aria-label={`Pilih aset SDM baris ${i + 1}`}
            value={emp.aset_sdm_id ? String(emp.aset_sdm_id) : ""}
            onChange={(e) => onPickPegawai(i, e.target.value)}
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">— Pilih Pegawai dari Aset SDM —</option>
            {(lookup?.pegawai ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama}
              </option>
            ))}
          </select>
          <input
            value={emp.nama}
            aria-label={`Nama pegawai baris ${i + 1}`}
            onChange={(e) => onUpdateEmp(i, { nama: e.target.value })}
            placeholder="Nama Pegawai..."
            className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </td>
      <td className="border-r border-slate-100 px-3 py-2 dark:border-slate-800">
        <select
          value={emp.peran}
          aria-label={`Peran SMKI ${emp.nama || `pegawai ${i + 1}`}`}
          onChange={(e) => onUpdateEmp(i, { peran: e.target.value as "Kordinator" | "Team Teknis" })}
          className={`rounded-md border px-2 py-1 text-xs font-extrabold focus:outline-none ${peranCls}`}
        >
          <option value="Kordinator">Kordinator</option>
          <option value="Team Teknis">Team Teknis</option>
        </select>
      </td>
      {competencies.slice(0, nEmp).map((_, cIdx) => {
        const val = emp.levels[cIdx] ?? 0;
        return (
          <td key={cIdx} className="border-r border-slate-100 p-1 text-center dark:border-slate-800">
            <select
              value={val}
              aria-label={`Level kompetensi ${cIdx + 1} untuk ${emp.nama || `pegawai ${i + 1}`}`}
              onChange={(e) => {
                const next = [...emp.levels];
                next[cIdx] = Number(e.target.value);
                onUpdateEmp(i, { levels: next });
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
      <td className="px-2 py-2 text-center">
        <button
          type="button"
          onClick={() => onDeleteEmp(i, emp.nama || `Pegawai #${i + 1}`)}
          disabled={!canDelete}
          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:hover:bg-rose-950/40"
          title="Hapus baris pegawai ini"
          aria-label={`Hapus ${emp.nama || `pegawai ${i + 1}`}`}
        >
          <Trash2 size={13} />
        </button>
      </td>
    </tr>
  );
}

export default function MatrixEmployeesTab({
  unitTitle,
  resetDefaultEmployees,
  addEmployee,
  nEmp,
  doc,
  setDoc,
  displayEmployees,
  lookup,
  pickPegawai,
  updateEmp,
  setComp,
}: MatrixEmployeesTabProps) {
  const handleDeleteEmp = (idx: number, name: string) => {
    if (displayEmployees.length <= 1) return;
    setDoc((d) =>
      d
        ? {
            ...d,
            employees: (d.employees && d.employees.length > 0 ? d.employees : displayEmployees).filter(
              (_, i) => i !== idx
            ),
          }
        : d
    );
    toast(`Baris ${name} dihapus dari draf.`);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/40 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Penilaian Kompetensi Pegawai — {unitTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Pilih pegawai dari <strong>Aset SDM</strong> atau ketik nama secara manual, tentukan tingkatan peran, lalu isi level kompetensi aktual (<code className="font-mono">0–4</code>).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetDefaultEmployees}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw size={13} /> Reset Default 16 Pegawai
          </button>
          <button
            type="button"
            onClick={addEmployee}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-800"
          >
            <Plus size={14} /> Tambah Pegawai
          </button>
        </div>
      </div>

      <p className="border-b border-slate-100 px-5 pb-2 pt-2 text-[11px] text-slate-400 dark:border-slate-800 md:hidden">
        Geser tabel ke kanan untuk melihat semua kolom kompetensi.
      </p>
      <div className="max-h-[62vh] overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-left text-xs" aria-label="Penilaian kompetensi pegawai">
          <thead className="sticky top-0 z-20 bg-slate-100/95 text-slate-700 backdrop-blur-sm dark:bg-slate-800/95 dark:text-slate-200">
            <tr>
              <th scope="col" className="sticky left-0 z-30 w-10 border-b border-r border-slate-200 bg-slate-100 px-2 py-3 text-center font-extrabold dark:border-slate-700 dark:bg-slate-800">
                No
              </th>
              <th scope="col" className="sticky left-10 z-30 min-w-[220px] border-b border-r border-slate-200 bg-slate-100 px-4 py-3 font-extrabold dark:border-slate-700 dark:bg-slate-800">
                Nama Pegawai (Pilih SDM)
              </th>
              <th scope="col" className="min-w-[140px] border-b border-r border-slate-200 px-3 py-3 font-extrabold dark:border-slate-700">
                Peran SMKI
              </th>
              {doc.competencies.slice(0, nEmp).map((c, i) => (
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
            {displayEmployees.map((emp, i) => (
              <EmployeeRow
                key={i}
                emp={emp}
                i={i}
                nEmp={nEmp}
                canDelete={displayEmployees.length > 1}
                competencies={doc.competencies}
                lookup={lookup}
                onPickPegawai={pickPegawai}
                onUpdateEmp={updateEmp}
                onDeleteEmp={handleDeleteEmp}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
