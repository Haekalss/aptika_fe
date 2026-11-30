import {
  DEFAULT_COMPETENCIES,
  type MatrixDocument,
} from "@/services/smki/matrixCompetencyService";
import { normalizeRoleGroups } from "./smkiMatrixExcelStyles";
import { buildRolesMatrixSheet } from "./smkiMatrixSheetBuilders";
import {
  buildEmployeeMatrixSheet,
  resolveEmpRows,
} from "./smkiMatrixEmployeeSheet";
import {
  buildGapAnalisisSheet,
  buildRencanaTrainingSheet,
} from "./smkiMatrixGapTrainingSheets";

export async function exportMatrixCompetencyXlsx(doc: MatrixDocument): Promise<void> {
  // @ts-ignore: bundel browser exceljs
  const mod: any = await import("exceljs/dist/exceljs.min.js");
  const ExcelJS = mod.default ?? mod;
  const wb = new ExcelJS.Workbook();
  wb.creator = "SMKI Diskominfo Jabar";

  const comps = doc.competencies?.length ? doc.competencies : DEFAULT_COMPETENCIES;
  const isDefault16 =
    comps.length === 16 &&
    comps.every((c, i) => c === `K-${String(i + 1).padStart(2, "0")}`);

  const nRoles = isDefault16 ? 15 : comps.length;
  const nEmp = comps.length;
  const nGap = isDefault16 ? 15 : comps.length;

  const { groups: roleGroups, activeUnitIndex } = normalizeRoleGroups(
    doc,
    Math.max(nRoles, nEmp)
  );

  const { activeKordinatorRow, activeTeamTeknisRow } = buildRolesMatrixSheet(
    wb,
    comps,
    nRoles,
    roleGroups,
    activeUnitIndex
  );

  const activeGroup = roleGroups[activeUnitIndex] ?? roleGroups[0];
  const empRows = resolveEmpRows(doc);
  const unitHeaderLabel = (doc.nama_unit_kerja || "").trim() || "SMKI Bidang.....";

  buildEmployeeMatrixSheet(wb, comps, nEmp, unitHeaderLabel, empRows, activeGroup);
  buildGapAnalisisSheet(
    wb,
    comps,
    nGap,
    unitHeaderLabel,
    empRows,
    activeGroup,
    activeKordinatorRow,
    activeTeamTeknisRow
  );
  buildRencanaTrainingSheet(wb, doc);

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const suffix = (doc.nama_unit_kerja || "").trim();
  a.download = suffix
    ? `FR-031 Matrix Competency - ${suffix.replace(/[\\/:*?"<>|]/g, "_")}.xlsx`
    : "FR-031 Matrix Competency.xlsx";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
