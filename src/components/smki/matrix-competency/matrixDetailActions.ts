import {
  buildDefaultEmployees,
  DEFAULT_EMPLOYEE_LEVELS,
  DEFAULT_KORDINATOR_LEVELS,
  DEFAULT_TEAM_TEKNIS_LEVELS,
  type MatrixDocument,
  type MatrixEmployeeRow,
  type MatrixLookup,
} from "@/services/smki/matrixCompetencyService";
import { fit, level0, shortCompCode } from "./matrixHelpers";

export function applyResizeComps(doc: MatrixDocument, next: string[]): MatrixDocument {
  const len = next.length;
  return {
    ...doc,
    competencies: next,
    roles: doc.roles.map((r) => ({ ...r, levels: fit(r.levels, len) })),
    employees: doc.employees.map((e) => ({ ...e, levels: fit(e.levels, len) })),
  };
}

export function applyPickPegawai(
  doc: MatrixDocument,
  i: number,
  asetId: string,
  lookup: MatrixLookup | null
): MatrixDocument {
  const baseList =
    doc.employees.length > 0
      ? doc.employees
      : buildDefaultEmployees(doc.competencies.length);
  if (!asetId) {
    return {
      ...doc,
      employees: baseList.map((e, idx) =>
        idx === i ? { ...e, aset_sdm_id: null } : e
      ),
    };
  }
  const p = lookup?.pegawai.find((x) => String(x.id) === asetId);
  if (!p) return doc;
  return {
    ...doc,
    employees: baseList.map((e, idx) =>
      idx === i
        ? { ...e, aset_sdm_id: p.id, nama: p.nama, nip: p.nip, jabatan: p.jabatan }
        : e
    ),
  };
}

export function applyAddUnitGroup(
  doc: MatrixDocument,
  roleGroupsCount: number
): MatrixDocument {
  const len = doc.competencies.length;
  const newUnit = `SMKI Bidang Baru ${roleGroupsCount + 1}`;
  return {
    ...doc,
    roles: [
      ...doc.roles,
      {
        unit_label: newUnit,
        peran: "Kordinator",
        levels: fit(DEFAULT_KORDINATOR_LEVELS, len),
      },
      {
        unit_label: newUnit,
        peran: "Team Teknis",
        levels: fit(DEFAULT_TEAM_TEKNIS_LEVELS, len),
      },
    ],
  };
}

export function applyAddEmployee(doc: MatrixDocument): MatrixDocument {
  const baseList =
    doc.employees.length > 0
      ? doc.employees
      : buildDefaultEmployees(doc.competencies.length);
  return {
    ...doc,
    employees: [
      ...baseList,
      {
        nama: "",
        jabatan: "Team Teknis",
        peran: "Team Teknis",
        levels: fit(DEFAULT_EMPLOYEE_LEVELS[1].levels, doc.competencies.length),
        usulan_training: "",
      },
    ],
  };
}

export function buildTrainingFromGaps(
  doc: MatrixDocument,
  displayEmployees: MatrixEmployeeRow[],
  gaps: Map<number, (number | null)[]>
) {
  return displayEmployees
    .map((e, idx) => ({ e, idx, gap: gaps.get(idx) ?? [] }))
    .filter(({ gap }) => gap.some((g) => (g ?? 0) < 0))
    .map(({ e, idx, gap }) => {
      const need = gap
        .map((g, i) => ((g ?? 0) < 0 ? shortCompCode(doc.competencies[i], i) : null))
        .filter(Boolean)
        .join(", ");
      return {
        nama: e.nama.trim() || `${e.peran} #${idx + 1}`,
        jabatan: e.jabatan.trim() || e.peran,
        usulan_training:
          e.usulan_training?.trim() ||
          (need
            ? `Penguatan kompetensi SMKI (${need})`
            : "Pelatihan kompetensi SMKI"),
      };
    });
}

export function buildSavePayload(
  doc: MatrixDocument,
  comps: string[],
  displayEmployees: MatrixEmployeeRow[]
) {
  return {
    nama_unit_kerja: doc.nama_unit_kerja?.trim() || null,
    competencies: comps,
    roles: doc.roles.map((r) => ({
      unit_label: r.unit_label.trim(),
      peran: r.peran,
      levels: r.levels.map(level0),
    })),
    employees: displayEmployees.map((e) => ({
      aset_sdm_id: e.aset_sdm_id ?? null,
      nama: e.nama.trim(),
      nip: e.nip?.trim() || null,
      jabatan: e.jabatan.trim() || e.peran,
      peran: e.peran,
      levels: e.levels.map(level0),
      usulan_training: e.usulan_training?.trim() || null,
    })),
    trainings: doc.trainings
      .filter((t) => t.nama.trim() || t.usulan_training.trim())
      .map((t) => ({
        nama: t.nama.trim() || "-",
        jabatan: t.jabatan.trim() || "-",
        usulan_training: t.usulan_training.trim() || "-",
      })),
  };
}
