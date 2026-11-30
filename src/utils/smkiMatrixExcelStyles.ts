import {
  DEFAULT_COMPETENCIES,
  DEFAULT_EMPLOYEE_LEVELS,
  DEFAULT_KORDINATOR_LEVELS,
  DEFAULT_SMKI_UNITS,
  DEFAULT_TEAM_TEKNIS_LEVELS,
  type MatrixDocument,
  type MatrixRoleRow,
} from "@/services/smki/matrixCompetencyService";

export const FONT_TAHOMA = "Tahoma";
export const FONT_ARIAL = "Arial";
export const ORG = "Dinas Komunikasi dan Informatika Provinsi Jawa Barat";
export const K006 =
  "Kemampuan yang terdapat pada K-006 Kebijakan Standar Kompetensi Sistem Manajemen Keamanan Informasi";

export const CYAN_FILL = "FFCCFFFF"; // #CCFFFF
export const GRAY_FILL = "FFC0C0C0"; // #C0C0C0
export const BLUE_HEADER_FILL = "FF00B0F0"; // #00B0F0
export const PINK_0_FILL = "FFFF99CC"; // #FF99CC (level 0)
export const YELLOW_1_FILL = "FFFFFF99"; // #FFFF99 (level 1)
export const GREEN_4_FILL = "FF00FF00"; // #00FF00 (level 4)

export const LEGEND = [
  "Definisi",
  "0 - Tidak perlu memiliki pengetahuan",
  "1 - Harus memiliki pengetahuan dasar",
  "2 - Harus dilakukan dengan dukungan",
  "3 - Harus memiliki pengetahuan & melakukannya secara mandiri",
  "4 - Harus pandai teori dan praktis dan bisa melatih",
];

export function colLetter(colNumber: number): string {
  let n = colNumber;
  let letter = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
}

export function resolveCompHeader(label: string | undefined): string {
  const trimmed = (label ?? "").trim();
  if (!trimmed || /^K-\d+$/i.test(trimmed)) {
    return K006;
  }
  return trimmed;
}

export function solidFill(argb: string) {
  return {
    type: "pattern" as const,
    pattern: "solid" as const,
    fgColor: { argb },
  };
}

export function levelColorFill(val: number | null | undefined) {
  if (val === 0) return solidFill(PINK_0_FILL);
  if (val === 1) return solidFill(YELLOW_1_FILL);
  if (val === 4) return solidFill(GREEN_4_FILL);
  return undefined;
}

export const DATA_CELL_BORDER = {
  left: { style: "thin" as const },
  top: { style: "hair" as const },
  bottom: { style: "hair" as const },
};

export const BOX_MEDIUM_BORDER = {
  top: { style: "medium" as const },
  left: { style: "medium" as const },
  bottom: { style: "medium" as const },
  right: { style: "medium" as const },
};

export const BOX_THIN_BORDER = {
  top: { style: "thin" as const },
  left: { style: "thin" as const },
  bottom: { style: "thin" as const },
  right: { style: "thin" as const },
};

export function addMatrixConditionalFormatting(ws: any, refRange: string) {
  if (typeof ws.addConditionalFormatting !== "function") return;
  ws.addConditionalFormatting({
    ref: refRange,
    rules: [
      {
        type: "cellIs",
        operator: "equal",
        priority: 1,
        formulae: [4],
        style: { fill: solidFill(GREEN_4_FILL) },
      },
      {
        type: "cellIs",
        operator: "equal",
        priority: 2,
        formulae: [1],
        style: { fill: solidFill(YELLOW_1_FILL) },
      },
      {
        type: "cellIs",
        operator: "equal",
        priority: 3,
        formulae: [0],
        style: { fill: solidFill(PINK_0_FILL) },
      },
    ],
  });
}

export function normalizeRoleGroups(
  doc: MatrixDocument,
  nCols: number
): {
  groups: { unit: string; kordinator: number[]; teamTeknis: number[] }[];
  activeUnitIndex: number;
} {
  const fit = (arr: number[] | undefined, fallback: number[]) =>
    Array.from({ length: nCols }, (_, i) => {
      const v = arr?.[i];
      return v !== undefined && v !== null
        ? Number(v)
        : (fallback[i] ?? fallback[fallback.length - 1] ?? 0);
    });

  const inputGroups: { unit: string; rows: MatrixRoleRow[] }[] = [];
  (doc.roles ?? []).forEach((r) => {
    const u = (r.unit_label || "").trim() || doc.nama_unit_kerja || "SMKI Bidang.....";
    const found = inputGroups.find((g) => g.unit.toLowerCase() === u.toLowerCase());
    if (found) found.rows.push(r);
    else inputGroups.push({ unit: u, rows: [r] });
  });

  const isAllZero = (arr: number[] | undefined) =>
    !arr || arr.every((v) => Number(v) === 0);

  const resultGroups: { unit: string; kordinator: number[]; teamTeknis: number[] }[] = [];

  if (inputGroups.length >= 2) {
    inputGroups.forEach((g) => {
      const kRow = g.rows.find((x) => x.peran === "Kordinator");
      const tRow = g.rows.find((x) => x.peran === "Team Teknis");
      resultGroups.push({
        unit: g.unit,
        kordinator: fit(
          isAllZero(kRow?.levels) ? undefined : kRow?.levels,
          DEFAULT_KORDINATOR_LEVELS
        ),
        teamTeknis: fit(
          isAllZero(tRow?.levels) ? undefined : tRow?.levels,
          DEFAULT_TEAM_TEKNIS_LEVELS
        ),
      });
    });
  } else {
    const singleGroup = inputGroups[0];
    const singleK = singleGroup?.rows.find((x) => x.peran === "Kordinator")?.levels;
    const singleT = singleGroup?.rows.find((x) => x.peran === "Team Teknis")?.levels;
    const kLevels = fit(
      isAllZero(singleK) ? undefined : singleK,
      DEFAULT_KORDINATOR_LEVELS
    );
    const tLevels = fit(
      isAllZero(singleT) ? undefined : singleT,
      DEFAULT_TEAM_TEKNIS_LEVELS
    );

    DEFAULT_SMKI_UNITS.forEach((unit) => {
      resultGroups.push({
        unit,
        kordinator: [...kLevels],
        teamTeknis: [...tLevels],
      });
    });

    const customUnit = (doc.nama_unit_kerja || singleGroup?.unit || "").trim();
    if (
      customUnit &&
      customUnit !== "Unit Kerja" &&
      !resultGroups.some(
        (g) =>
          g.unit.toLowerCase().includes(customUnit.toLowerCase()) ||
          customUnit
            .toLowerCase()
            .includes(g.unit.replace(/^SMKI\s+/i, "").toLowerCase())
      )
    ) {
      resultGroups.push({
        unit: customUnit,
        kordinator: [...kLevels],
        teamTeknis: [...tLevels],
      });
    }
  }

  const target = (doc.nama_unit_kerja || "").trim().toLowerCase();
  let activeUnitIndex = 3; // Default in FR-031 Matrix Competency.xlsx is index 3 (rows 14 & 15)
  if (target) {
    const idx = resultGroups.findIndex((g) => {
      const u = g.unit.toLowerCase();
      const stripped = u.replace(/^smki\s+/i, "");
      return u === target || u.includes(target) || target.includes(stripped);
    });
    if (idx >= 0) activeUnitIndex = idx;
  }
  if (activeUnitIndex >= resultGroups.length) {
    activeUnitIndex = 0;
  }

  return { groups: resultGroups, activeUnitIndex };
}

/**
 * Ekspor 100% sesuai XML asli `FR-031 Matrix Competency.xlsx`:
 * - Sheet 1: `Roles Matrix (2)`
 * - Sheet 2: `Employee  Matrix`
 * - Sheet 3: `Gap Analisis`
 * - Sheet 4: `Rencana Training`
 */
