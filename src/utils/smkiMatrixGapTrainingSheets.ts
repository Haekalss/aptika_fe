import { type MatrixDocument } from "@/services/smki/matrixCompetencyService";
import {
  FONT_TAHOMA,
  FONT_ARIAL,
  CYAN_FILL,
  GRAY_FILL,
  BLUE_HEADER_FILL,
  PINK_0_FILL,
  LEGEND,
  colLetter,
  resolveCompHeader,
  solidFill,
  levelColorFill,
  DATA_CELL_BORDER,
  BOX_MEDIUM_BORDER,
  BOX_THIN_BORDER,
  addMatrixConditionalFormatting,
} from "./smkiMatrixExcelStyles";
import type { RoleGroupEntry } from "./smkiMatrixSheetBuilders";
import type { resolveEmpRows } from "./smkiMatrixEmployeeSheet";

export function buildGapAnalisisSheet(
  wb: any,
  comps: string[],
  nGap: number,
  unitHeaderLabel: string,
  empRows: ReturnType<typeof resolveEmpRows>,
  activeGroup: RoleGroupEntry,
  activeKordinatorRow: number,
  activeTeamTeknisRow: number
) {
  const ws = wb.addWorksheet("Gap Analisis", {
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  ws.getColumn(1).width = 37.44;
  ws.getColumn(2).width = 13.33;
  ws.getColumn(3).width = 4.44;
  const gapColWidths = [11.11, 10.11, 4.44, 4.44, 3.11, 4.44, 4.44, 4.44, 4.44, 4.44, 4.44, 4.44, 4.44, 4.44, 3.11];
  for (let i = 0; i < nGap; i++) ws.getColumn(4 + i).width = gapColWidths[i] ?? 4.44;

  ws.getRow(1).height = 100.2;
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

  for (let i = 0; i < nGap; i++) {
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

  for (let i = 0; i < nGap; i++) {
    const c = ws.getCell(2, 4 + i);
    if (i === 0) c.value = 8;
    if (i < nGap - 1) {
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

  const c3 = ws.getCell(3, 3);
  c3.font = { name: FONT_ARIAL, size: 10 };
  c3.alignment = { horizontal: "center", vertical: "middle" };
  c3.fill = solidFill(CYAN_FILL);
  c3.border = DATA_CELL_BORDER;

  for (let i = 0; i < nGap; i++) {
    const c = ws.getCell(3, 4 + i);
    c.font = { name: FONT_ARIAL, size: 10 };
    c.alignment = { horizontal: "center", vertical: "middle" };
    if (i < nGap - 1) c.border = DATA_CELL_BORDER;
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

  for (let i = 0; i < nGap; i++) {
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

    const isKord = e.peran === "Kordinator";
    const stdArr = isKord ? activeGroup.kordinator : activeGroup.teamTeknis;
    const roleSheetRow = isKord ? activeKordinatorRow : activeTeamTeknisRow;

    for (let i = 0; i < nGap; i++) {
      const empColLet = colLetter(4 + i);
      const roleColLet = colLetter(3 + i);
      const roleCellRef = isKord ? `${roleColLet}${roleSheetRow}` : `$${roleColLet}$${roleSheetRow}`;
      const gapResult = Number(e.levels[i] ?? stdArr[i] ?? 0) - Number(stdArr[i] ?? 0);

      const cd = ws.getCell(r, 4 + i);
      cd.value = {
        formula: `'Employee  Matrix'!${empColLet}${r}-'Roles Matrix (2)'!${roleCellRef}`,
        result: gapResult,
      };
      cd.numFmt = "0";
      cd.font = { name: FONT_ARIAL, size: 10 };
      cd.alignment = { horizontal: "center", vertical: "middle" };
      cd.border = DATA_CELL_BORDER;
      const f = levelColorFill(gapResult);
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
  for (let i = 0; i < nGap; i++) {
    const cd = ws.getCell(r, 4 + i);
    cd.font = { name: FONT_ARIAL, size: 10 };
    cd.alignment = { horizontal: "center", vertical: "middle" };
    cd.fill = solidFill(PINK_0_FILL);
    cd.border = DATA_CELL_BORDER;
  }
  const lastGapGridRow = r;
  r += 1;

  addMatrixConditionalFormatting(ws, `D4:${colLetter(3 + nGap)}${lastGapGridRow}`);

  LEGEND.forEach((text, idx) => {
    ws.getRow(r).height = idx === 0 ? 17.4 : idx >= 4 ? 26.4 : 15;
    const c = ws.getCell(r, 1);
    c.value = text;
    c.font = { name: FONT_TAHOMA, size: 10, bold: idx === 0 };
    c.alignment = { horizontal: "left", wrapText: true };
    r += 1;
  });
}

export function buildRencanaTrainingSheet(wb: any, doc: MatrixDocument) {
  const ws = wb.addWorksheet("Rencana Training", {
    pageSetup: { orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  [4.66, 3.44, 30.66, 44.11, 24.78, 10.66].forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });

  ws.getRow(1).height = 28.5;
  ws.mergeCells("B1:E1");
  const b1 = ws.getCell(1, 2);
  b1.value = "RENCANA TRAINING";
  b1.font = { name: FONT_TAHOMA, size: 18, bold: true };
  b1.alignment = { horizontal: "center", vertical: "middle" };

  ws.getRow(2).height = 15;
  const b2 = ws.getCell(2, 2);
  b2.value = doc.nama_unit_kerja ? `Nama Unit Kerja : ${doc.nama_unit_kerja}` : "Nama Unit Kerja : ";
  b2.font = { name: FONT_TAHOMA, size: 10, bold: false };
  b2.alignment = { horizontal: "left" };

  ws.getRow(3).height = 12.75;
  ws.getRow(4).height = 12.75;
  ["No", "Nama", "Jabatan ", "Usulan Training"].forEach((h, idx) => {
    const c = ws.getCell(4, 2 + idx);
    c.value = h;
    c.font = { name: FONT_TAHOMA, size: idx === 0 ? 11 : 10, bold: false };
    c.alignment = { horizontal: "center", vertical: "middle" };
    c.fill = solidFill(BLUE_HEADER_FILL);
    c.border = BOX_THIN_BORDER;
  });

  const trainingRows = doc.trainings?.length
    ? doc.trainings
    : (doc.employees ?? [])
        .filter((e) => (e.gap ?? []).some((g) => (g ?? 0) < 0) || !!e.usulan_training)
        .map((e) => ({ nama: e.nama, jabatan: e.jabatan, usulan_training: e.usulan_training || "" }));

  const totalTrainingRows = Math.max(26, trainingRows.length);
  for (let i = 0; i < totalTrainingRows; i++) {
    const r = 5 + i;
    ws.getRow(r).height = 12.75;
    const t = trainingRows[i];

    const cNo = ws.getCell(r, 2);
    cNo.value = i + 1;
    cNo.font = { name: FONT_TAHOMA, size: 10 };
    cNo.alignment = { horizontal: "center" };
    cNo.border = BOX_THIN_BORDER;

    const cNama = ws.getCell(r, 3);
    if (t?.nama) cNama.value = t.nama;
    cNama.font = { name: FONT_ARIAL, size: 11 };
    cNama.alignment = { horizontal: "left" };
    cNama.border = BOX_THIN_BORDER;

    const cJab = ws.getCell(r, 4);
    if (t?.jabatan) cJab.value = t.jabatan;
    cJab.font = { name: FONT_TAHOMA, size: 10 };
    cJab.border = BOX_THIN_BORDER;

    const cUsulan = ws.getCell(r, 5);
    if (t?.usulan_training) cUsulan.value = t.usulan_training;
    cUsulan.font = { name: FONT_TAHOMA, size: 10 };
    cUsulan.border = BOX_THIN_BORDER;
  }

  for (let extra = 0; extra < 2; extra++) {
    const r = 5 + totalTrainingRows + extra;
    ws.getRow(r).height = 12.75;
    for (let col = 2; col <= 5; col++) {
      const c = ws.getCell(r, col);
      c.font = { name: FONT_TAHOMA, size: 10 };
      if (col === 2) c.alignment = { horizontal: "center" };
      c.border = BOX_THIN_BORDER;
    }
  }
}
