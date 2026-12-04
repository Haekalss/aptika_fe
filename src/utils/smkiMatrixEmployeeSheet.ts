import {
  DEFAULT_EMPLOYEE_LEVELS,
  type MatrixDocument,
} from "@/services/smki/matrixCompetencyService";
import {
  FONT_TAHOMA,
  FONT_ARIAL,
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
import type { RoleGroupEntry } from "./smkiMatrixSheetBuilders";

export function resolveEmpRows(doc: MatrixDocument) {
  const rawEmps = doc.employees ?? [];
  const allEmpsZero =
    rawEmps.length > 0 &&
    rawEmps.every((e) => (e.levels ?? []).every((v) => Number(v) === 0));

  if (rawEmps.length > 0 && !allEmpsZero) return rawEmps;
  return DEFAULT_EMPLOYEE_LEVELS.map((row, idx) => ({
    nama: rawEmps[idx]?.nama ?? "",
    jabatan: rawEmps[idx]?.jabatan ?? "",
    peran: row.peran,
    levels: [...row.levels],
  }));
}

export function buildEmployeeMatrixSheet(
  wb: any,
  comps: string[],
  nEmp: number,
  unitHeaderLabel: string,
  empRows: ReturnType<typeof resolveEmpRows>,
  activeGroup: RoleGroupEntry
) {
  const ws = wb.addWorksheet("Employee  Matrix", {
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  ws.getColumn(1).width = 37.44;
  ws.getColumn(2).width = 13.33;
  ws.getColumn(3).width = 4.44;
  const empColWidths = [3.11, 3.11, 4.44, 4.44, 3.11, 4.44, 4.44, 4.44, 4.44, 4.44, 4.44, 4.44, 4.44, 4.44, 4.44, 3.11];
  for (let i = 0; i < nEmp; i++) ws.getColumn(4 + i).width = empColWidths[i] ?? 4.44;

  ws.getRow(1).height = 150.75;
  const a1 = ws.getCell(1, 1);
  a1.value = "Employee Names";
  a1.font = { name: FONT_ARIAL, size: 12, bold: true };
  a1.alignment = { horizontal: "left", wrapText: true };
  a1.border = BOX_MEDIUM_BORDER;

  const b1 = ws.getCell(1, 2);
  b1.font = { name: FONT_ARIAL, size: 12, bold: true };
  b1.alignment = { horizontal: "left", wrapText: true };

  const c1 = ws.getCell(1, 3);
  c1.value = "Kemampuan yang dimiliki";
  c1.font = { name: FONT_TAHOMA, size: 10, bold: true };
  c1.alignment = { horizontal: "left", textRotation: 90 };
  c1.fill = solidFill(CYAN_FILL);

  for (let i = 0; i < nEmp; i++) {
    const c = ws.getCell(1, 4 + i);
    c.value = resolveCompHeader(comps[i]);
    c.font = { name: FONT_TAHOMA, size: 10, bold: false };
    c.alignment = { horizontal: "left", textRotation: 90 };
  }

  const row2 = ws.getRow(2);
  row2.height = 3.75;
  row2.hidden = true;
  const c2 = ws.getCell(2, 3);
  c2.value = 7;
  c2.font = { name: FONT_TAHOMA, size: 9 };
  c2.fill = solidFill(GRAY_FILL);
  c2.border = { left: { style: "thin" } };

  for (let i = 0; i < nEmp; i++) {
    const c = ws.getCell(2, 4 + i);
    if (i === 0) c.value = 8;
    if (i < nEmp - 1) {
      c.font = { name: FONT_TAHOMA, size: 9 };
      c.fill = solidFill(GRAY_FILL);
      c.border = { left: { style: "thin" } };
    }
  }

  ws.getRow(3).height = 18;
  ws.getCell(3, 1).font = { name: FONT_ARIAL, size: 14, bold: true };
  ws.getCell(3, 1).fill = solidFill(CYAN_FILL);
  const b3 = ws.getCell(3, 2);
  b3.value = "Tingkatan";
  b3.font = { name: FONT_ARIAL, size: 14, bold: true };
  b3.fill = solidFill(CYAN_FILL);

  for (let col = 3; col < 4 + nEmp; col++) {
    const c = ws.getCell(3, col);
    c.font = { name: FONT_ARIAL, size: 10 };
    c.alignment = { horizontal: "center", vertical: "middle" };
    c.fill = solidFill(CYAN_FILL);
    c.border = DATA_CELL_BORDER;
  }

  ws.getRow(4).height = 13.5;
  ws.getCell(4, 1).value = unitHeaderLabel;
  ws.getCell(4, 1).font = { name: FONT_ARIAL, size: 11, bold: true };
  ws.getCell(4, 2).font = { name: FONT_ARIAL, size: 11 };

  const c4 = ws.getCell(4, 3);
  c4.font = { name: FONT_ARIAL, size: 10 };
  c4.alignment = { horizontal: "center", vertical: "middle" };
  c4.fill = solidFill(CYAN_FILL);
  c4.border = DATA_CELL_BORDER;

  for (let i = 0; i < nEmp; i++) {
    const c = ws.getCell(4, 4 + i);
    c.font = { name: FONT_ARIAL, size: 10 };
    c.alignment = { horizontal: "center", vertical: "middle" };
    c.fill = solidFill(PINK_0_FILL);
    c.border = DATA_CELL_BORDER;
  }

  let r = 5;
  empRows.forEach((e, empIdx) => {
    ws.getRow(r).height = 13.5;
    if (e.nama) ws.getCell(r, 1).value = e.nama;
    ws.getCell(r, 1).font = { name: FONT_ARIAL, size: 11 };
    ws.getCell(r, 1).alignment = { horizontal: "left" };

    ws.getCell(r, 2).value = e.peran;
    ws.getCell(r, 2).font = { name: FONT_ARIAL, size: 11 };
    ws.getCell(r, 2).alignment = { horizontal: "left" };

    const cc = ws.getCell(r, 3);
    cc.font = { name: FONT_ARIAL, size: 10, bold: empIdx >= 1 };
    cc.alignment = { horizontal: "center", vertical: "middle" };
    cc.fill = solidFill(CYAN_FILL);
    cc.border = DATA_CELL_BORDER;

    for (let i = 0; i < nEmp; i++) {
      const fallbackLv =
        e.peran === "Kordinator" ? (activeGroup?.kordinator[i] ?? 3) : (activeGroup?.teamTeknis[i] ?? 3);
      const lv = Number(e.levels[i] ?? fallbackLv);
      const cd = ws.getCell(r, 4 + i);
      cd.value = lv;
      cd.numFmt = "0";
      cd.font = { name: FONT_ARIAL, size: 10 };
      cd.alignment = { horizontal: "center", vertical: "middle" };
      cd.border = DATA_CELL_BORDER;
      const f = levelColorFill(lv);
      if (f) cd.fill = f;
    }
    r += 1;
  });

  ws.getRow(r).height = 13.5;
  ws.getCell(r, 1).font = { name: FONT_ARIAL, size: 11 };
  ws.getCell(r, 2).font = { name: FONT_ARIAL, size: 11 };
  const ccBlank = ws.getCell(r, 3);
  ccBlank.font = { name: FONT_ARIAL, size: 10, bold: true };
  ccBlank.alignment = { horizontal: "center", vertical: "middle" };
  ccBlank.fill = solidFill(CYAN_FILL);
  ccBlank.border = DATA_CELL_BORDER;
  for (let i = 0; i < nEmp; i++) {
    const cd = ws.getCell(r, 4 + i);
    cd.font = { name: FONT_ARIAL, size: 10 };
    cd.alignment = { horizontal: "center", vertical: "middle" };
    cd.fill = solidFill(PINK_0_FILL);
    cd.border = DATA_CELL_BORDER;
  }
  const lastEmpGridRow = r;
  r += 1;

  addMatrixConditionalFormatting(ws, `D4:${colLetter(3 + nEmp)}${lastEmpGridRow}`);
  ws.getRow(r).height = 12;
  r += 1;

  LEGEND.forEach((text, idx) => {
    ws.getRow(r).height = idx === 0 ? 12.75 : idx >= 4 ? 26.4 : 15;
    const c = ws.getCell(r, 1);
    c.value = text;
    c.font = { name: FONT_TAHOMA, size: 10, bold: idx === 0 };
    c.alignment = { horizontal: "left", wrapText: true };
    r += 1;
  });
}
