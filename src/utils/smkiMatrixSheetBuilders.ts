import {
  DEFAULT_EMPLOYEE_LEVELS,
  type MatrixDocument,
} from "@/services/smki/matrixCompetencyService";
import {
  FONT_TAHOMA,
  FONT_ARIAL,
  ORG,
  CYAN_FILL,
  GRAY_FILL,
  PINK_0_FILL,
  LEGEND,
  colLetter,
  resolveCompHeader,
  solidFill,
  levelColorFill,
  DATA_CELL_BORDER,
  BOX_MEDIUM_BORDER,
  addMatrixConditionalFormatting,
} from "./smkiMatrixExcelStyles";

export interface RoleGroupEntry {
  unit: string;
  kordinator: number[];
  teamTeknis: number[];
}

export function buildRolesMatrixSheet(
  wb: any,
  comps: string[],
  nRoles: number,
  roleGroups: RoleGroupEntry[],
  activeUnitIndex: number
): { activeKordinatorRow: number; activeTeamTeknisRow: number } {
  let activeKordinatorRow = 14;
  let activeTeamTeknisRow = 15;

  const ws = wb.addWorksheet("Roles Matrix (2)", {
    views: [{ state: "normal", zoomScale: 85, zoomScaleNormal: 85 }],
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  ws.getColumn(1).width = 65.44;
  ws.getColumn(2).width = 4.44;
  for (let i = 0; i < nRoles; i++) ws.getColumn(3 + i).width = 4.44;
  ws.getColumn(3 + nRoles).width = 10.44;

  ws.getRow(1).height = 79.8;
  const a1 = ws.getCell(1, 1);
  a1.value = ORG;
  a1.font = { name: FONT_TAHOMA, size: 10, bold: true };
  a1.alignment = { horizontal: "left", wrapText: true };
  a1.border = BOX_MEDIUM_BORDER;

  const b1 = ws.getCell(1, 2);
  b1.value = "Kemampuan yang dimiliki";
  b1.font = { name: FONT_TAHOMA, size: 10, bold: true };
  b1.alignment = { horizontal: "left", textRotation: 90 };
  b1.fill = solidFill(CYAN_FILL);

  for (let i = 0; i < nRoles; i++) {
    const c = ws.getCell(1, 3 + i);
    c.value = resolveCompHeader(comps[i]);
    c.font = { name: FONT_TAHOMA, size: 10, bold: false };
    c.alignment = { horizontal: "left", textRotation: 90 };
  }

  const row2 = ws.getRow(2);
  row2.height = 3.75;
  row2.hidden = true;
  const b2 = ws.getCell(2, 2);
  b2.value = 7;
  b2.font = { name: FONT_TAHOMA, size: 10 };
  b2.fill = solidFill(GRAY_FILL);
  b2.border = { left: { style: "thin" } };

  const row2Nums: Record<number, number> = { 0: 8, 11: 9, 12: 10, 13: 9 };
  for (let i = 0; i < nRoles; i++) {
    const c = ws.getCell(2, 3 + i);
    if (row2Nums[i] !== undefined) c.value = row2Nums[i];
    c.font = { name: FONT_TAHOMA, size: 10 };
    c.fill = solidFill(GRAY_FILL);
    if (i < nRoles - 1) c.border = { left: { style: "thin" } };
  }

  ws.getRow(3).height = 18;
  const a3 = ws.getCell(3, 1);
  a3.font = { name: FONT_TAHOMA, size: 10, bold: true };
  a3.fill = solidFill(CYAN_FILL);

  const b3 = ws.getCell(3, 2);
  b3.font = { name: FONT_TAHOMA, size: 10 };
  b3.alignment = { horizontal: "center", vertical: "middle" };
  b3.fill = solidFill(CYAN_FILL);
  b3.border = DATA_CELL_BORDER;

  for (let i = 0; i < nRoles; i++) {
    const c = ws.getCell(3, 3 + i);
    c.font = { name: FONT_TAHOMA, size: 10 };
    c.alignment = { horizontal: "center", vertical: "middle" };
    c.fill = solidFill(CYAN_FILL);
    if (i < nRoles - 1) c.border = DATA_CELL_BORDER;
  }

  let r = 4;
  const writeUnitHeaderRow = (rowNum: number, label: string, regularLabel = false) => {
    ws.getRow(rowNum).height = rowNum <= 9 ? 13.5 : 12.75;
    const ca = ws.getCell(rowNum, 1);
    ca.value = label;
    ca.font = { name: FONT_TAHOMA, size: 10, bold: !regularLabel };

    const cb = ws.getCell(rowNum, 2);
    cb.font = { name: FONT_TAHOMA, size: 10, bold: rowNum >= 7 };
    cb.alignment = { horizontal: "center", vertical: "middle" };
    cb.fill = solidFill(CYAN_FILL);
    cb.border = DATA_CELL_BORDER;

    for (let i = 0; i < nRoles; i++) {
      const cc = ws.getCell(rowNum, 3 + i);
      cc.font = { name: FONT_TAHOMA, size: 10 };
      cc.alignment = { horizontal: "center", vertical: "middle" };
      cc.fill = solidFill(PINK_0_FILL);
      cc.border = DATA_CELL_BORDER;
    }
  };

  const writeRoleLevelRow = (rowNum: number, peranLabel: string, levels: number[]) => {
    ws.getRow(rowNum).height = rowNum <= 9 ? 13.5 : 12.75;
    const ca = ws.getCell(rowNum, 1);
    ca.value = peranLabel;
    ca.font = { name: FONT_TAHOMA, size: 10, bold: false };
    ca.alignment = { horizontal: "left" };

    const cb = ws.getCell(rowNum, 2);
    cb.font = { name: FONT_TAHOMA, size: 10, bold: rowNum >= 7 };
    cb.alignment = { horizontal: "center", vertical: "middle" };
    cb.fill = solidFill(CYAN_FILL);
    cb.border = DATA_CELL_BORDER;

    for (let i = 0; i < nRoles; i++) {
      const lv = Number(levels[i] ?? 0);
      const cc = ws.getCell(rowNum, 3 + i);
      cc.value = lv;
      cc.numFmt = "0";
      cc.font = { name: FONT_TAHOMA, size: 10 };
      cc.alignment = { horizontal: "center", vertical: "middle" };
      cc.border = DATA_CELL_BORDER;
      const f = levelColorFill(lv);
      if (f) cc.fill = f;
    }
  };

  roleGroups.forEach((g, idx) => {
    writeUnitHeaderRow(r, g.unit, false);
    r += 1;
    if (idx === activeUnitIndex) {
      activeKordinatorRow = r;
      activeTeamTeknisRow = r + 1;
    }
    writeRoleLevelRow(r, "Kordinator", g.kordinator);
    r += 1;
    writeRoleLevelRow(r, "Team Teknis", g.teamTeknis);
    r += 1;
  });

  writeUnitHeaderRow(r, "SEKRETARIAT SMKI", true);
  r += 1;

  ws.getRow(r).height = 12.75;
  const b26 = ws.getCell(r, 2);
  b26.font = { name: FONT_TAHOMA, size: 10, bold: true };
  b26.alignment = { horizontal: "center", vertical: "middle" };
  b26.fill = solidFill(CYAN_FILL);
  for (let i = 0; i < nRoles; i++) {
    const cc = ws.getCell(r, 3 + i);
    cc.font = { name: FONT_TAHOMA, size: 10 };
    cc.alignment = { horizontal: "center", vertical: "middle" };
    cc.fill = solidFill(PINK_0_FILL);
  }
  const lastMatrixRow = r;
  r += 1;

  addMatrixConditionalFormatting(ws, `C4:${colLetter(2 + nRoles)}${lastMatrixRow}`);

  LEGEND.forEach((text, idx) => {
    ws.getRow(r).height = 13.2;
    const c = ws.getCell(r, 1);
    c.value = text;
    c.font = { name: FONT_TAHOMA, size: 10, bold: idx === 0 };
    c.alignment = { horizontal: "left" };
    r += 1;
  });

  return { activeKordinatorRow, activeTeamTeknisRow };
}
