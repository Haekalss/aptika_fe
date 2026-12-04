import React from "react";
import { FileSpreadsheet, GraduationCap, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import toast from "react-hot-toast";
import { MatrixDocument, MatrixEmployeeRow, MatrixLookup } from "@/services/smki/matrixCompetencyService";

interface MatrixTrainingTabProps {
  unitTitle: string;
  generateTraining: () => void;
  addTraining: () => void;
  doc: MatrixDocument;
  setDoc: React.Dispatch<React.SetStateAction<MatrixDocument | null>>;
  employeesWithGap: number;
  displayEmployees: MatrixEmployeeRow[];
  lookup: MatrixLookup | null;
}

export default function MatrixTrainingTab({
  unitTitle,
  generateTraining,
  addTraining,
  doc,
  setDoc,
  employeesWithGap,
  displayEmployees,
  lookup,
}: MatrixTrainingTabProps) {
  const handleTrainingNameChange = (idx: number, v: string) => {
    const match = displayEmployees.find((emp) => emp.nama.trim().toLowerCase() === v.trim().toLowerCase());
    setDoc((d) =>
      d ? { ...d, trainings: d.trainings.map((x, j) => (j === idx ? { ...x, nama: v, jabatan: match?.peran || x.jabatan } : x)) } : d
    );
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/40 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Rencana Training — {unitTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Daftar usulan pelatihan bagi pegawai yang memerlukan peningkatan kompetensi SMKI.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={generateTraining}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            <Sparkles size={14} /> Tarik Otomatis dari Gap Analisis
          </button>
          <button
            type="button"
            onClick={addTraining}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
          >
            <Plus size={14} /> Tambah Usulan Training
          </button>
        </div>
      </div>

      <div className="p-5">
        {doc.trainings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-12 text-center dark:border-slate-800 dark:bg-slate-800/30">
            <GraduationCap
              size={32}
              className="mx-auto text-emerald-600/80"
            />
            <h3 className="mt-2.5 text-sm font-extrabold text-slate-800 dark:text-slate-100">
              Belum Ada Daftar Usulan Training
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              Anda dapat menarik rekomendasi pelatihan otomatis berdasarkan hasil{" "}
              <strong>Gap Analisis</strong> atau menambahkan baris usulan secara manual.
            </p>
            <div className="mt-4 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={generateTraining}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-700 shadow-xs hover:bg-emerald-50"
              >
                <Wand2 size={14} /> Tarik dari Gap Analisis ({employeesWithGap} Pegawai)
              </button>
              <button
                type="button"
                onClick={addTraining}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <Plus size={14} /> Tambah Baris Manual
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/80 text-slate-700 dark:border-slate-800 dark:bg-slate-800">
                  <th scope="col" className="w-12 px-3 py-3 text-center font-extrabold">
                    No
                  </th>
                  <th scope="col" className="w-64 px-4 py-3 font-extrabold">
                    Nama Pegawai
                  </th>
                  <th scope="col" className="w-64 px-4 py-3 font-extrabold">
                    Jabatan / Peran
                  </th>
                  <th scope="col" className="px-4 py-3 font-extrabold">
                    Usulan Materi Training
                  </th>
                  <th scope="col" className="w-14 px-3 py-3 text-center font-extrabold">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {doc.trainings.map((t, i) => (
                  <tr
                    key={i}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2.5 text-center font-bold text-slate-500">
                      {i + 1}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={t.nama}
                        aria-label={`Nama pegawai usulan training ${i + 1}`}
                        list="training-pegawai-list"
                        onChange={(e) => handleTrainingNameChange(i, e.target.value)}
                        placeholder="Ketik / pilih nama pegawai..."
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      <datalist id="training-pegawai-list">
                        {displayEmployees.map((e, idx) => (
                          <option key={idx} value={e.nama}>
                            {e.peran}
                          </option>
                        ))}
                      </datalist>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={t.jabatan}
                        aria-label={`Jabatan peran usulan training ${i + 1}`}
                        onChange={(e) => {
                          const v = e.target.value;
                          setDoc((d) =>
                            d
                              ? {
                                  ...d,
                                  trainings: d.trainings.map((x, idx) =>
                                    idx === i ? { ...x, jabatan: v } : x
                                  ),
                                }
                              : d
                          );
                        }}
                        placeholder="Jabatan / Peran..."
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={t.usulan_training}
                        aria-label={`Usulan materi training ${i + 1}`}
                        onChange={(e) => {
                          const v = e.target.value;
                          setDoc((d) =>
                            d
                              ? {
                                  ...d,
                                  trainings: d.trainings.map((x, idx) =>
                                    idx === i
                                      ? { ...x, usulan_training: v }
                                      : x
                                  ),
                                }
                              : d
                          );
                        }}
                        placeholder="Misal: Training ISO 27001 Lead Auditor, CISSP, CEH..."
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          const targetName = t.nama || `Baris #${i + 1}`;
                          setDoc((d) =>
                            d
                              ? {
                                  ...d,
                                  trainings: d.trainings.filter(
                                    (_, idx) => idx !== i
                                  ),
                                }
                              : d
                          );
                          toast(`Usulan training ${targetName} dihapus.`);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        title="Hapus baris training"
                        aria-label={`Hapus usulan training baris ${i + 1}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
          <FileSpreadsheet size={13} className="text-emerald-600" />
          <span>
            Saat diekspor ke Excel (<strong>.xlsx</strong>), sheet{" "}
            <strong>Rencana Training</strong> akan otomatis dicetak mengikuti format tabel 26 baris resmi FR-031.
          </span>
        </p>
      </div>
    </section>
  );
}
