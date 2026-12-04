import ExcelJS from "exceljs";
import {
  KomunikasiItem,
  HeaderInfoFR010,
} from "@/services/smki/komunikasiService";
import { fetchTteImageDataUrl } from "@/services/tteService";
import {
  MIN_ROWS_PER_SECTION,
  TEMPLATE_COL_WIDTHS,
  GREY_FILL,
  THIN_BORDER,
  ARIAL_11,
  ARIAL_11_BOLD,
  formatTanggalIndo,
  resolveSigners,
  measureImage,
  padRows,
  loadLogoDataUrl,
  styleKopCell,
  addTteImage,
  downloadWorkbook,
  SignerOverrides,
} from "./smkiKomunikasiExcelHelpers";

export {
  MIN_ROWS_PER_SECTION, formatTanggalIndo, resolveSigners,
  measureImage, padRows, loadLogoDataUrl,
};
export type { SignerOverrides };

export interface ExportFR010Options {
  header: HeaderInfoFR010;
  internalItems: KomunikasiItem[];
  eksternalItems: KomunikasiItem[];
  city?: string;
  signDate?: string;
  disusunNama?: string;
  disusunNip?: string;
  mengetahuiNama?: string;
  mengetahuiNip?: string;
}

const COL_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

async function buildKopHeader(
  wb: ExcelJS.Workbook,
  ws: ExcelJS.Worksheet,
  header: HeaderInfoFR010
) {
  ws.getRow(1).height = 26.25;
  ws.getRow(2).height = 24.75;
  ws.getRow(3).height = 26.25;

  ws.mergeCells("A1:B3");
  const logoCell = ws.getCell("A1");
  logoCell.border = THIN_BORDER as ExcelJS.Borders;
  logoCell.alignment = { horizontal: "center", vertical: "middle" };

  try {
    const logoDataUrl = await loadLogoDataUrl();
    if (logoDataUrl) {
      const natSize = await measureImage(logoDataUrl);
      const scale = Math.min(100 / natSize.w, 100 / natSize.h);
      const base64 = logoDataUrl.split(",")[1] ?? logoDataUrl;
      const imageId = wb.addImage({ base64, extension: "png" });
      ws.addImage(imageId, {
        tl: { col: 1, row: 0 },
        ext: {
          width: Math.round(natSize.w * scale),
          height: Math.round(natSize.h * scale),
        },
        editAs: "oneCell",
      });
    }
  } catch {
    // ignore logo error
  }

  ws.mergeCells("C1:E3");
  const titleCell = ws.getCell("C1");
  titleCell.value = "KOMUNIKASI SMKI";
  titleCell.font = { name: "Arial", size: 20, bold: true };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };
  titleCell.border = THIN_BORDER as ExcelJS.Borders;
  for (let r = 1; r <= 3; r++) {
    for (const c of ["A", "B", "C", "D", "E"]) {
      ws.getCell(`${c}${r}`).border = THIN_BORDER as ExcelJS.Borders;
    }
  }

  const meta: Array<[string, string, string]> = [
    ["F1", "No. Dokumen", String(header.no_dokumen ?? "FR-010/KOM.03.05/SANDIKAMI")],
    ["F2", "No. Revisi", String(header.no_revisi ?? "1.1")],
    ["F3", "Tanggal Berlaku", String(header.tanggal_berlaku ?? "07 Juli 2022")],
  ];
  for (const [labelAddr, label, value] of meta) {
    const r = labelAddr.slice(1);
    const labelCell = ws.getCell(labelAddr);
    labelCell.value = label;
    styleKopCell(labelCell);

    const colonCell = ws.getCell(`G${r}`);
    colonCell.value = ":";
    styleKopCell(colonCell);

    const valueCell = ws.getCell(`H${r}`);
    valueCell.value = value;
    styleKopCell(valueCell);
  }
}

export async function exportKomunikasiToExcel({
  header,
  internalItems,
  eksternalItems,
  ...signOpts
}: ExportFR010Options): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "SMKI APTIKA";
  const ws = wb.addWorksheet("Lembar1", {
    pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: false },
  });
  ws.pageSetup.margins = {
    left: 0.7, right: 0.7, top: 0.75, bottom: 0.75, header: 0.0, footer: 0.0,
  };

  COL_LETTERS.forEach((letter, i) => {
    ws.getColumn(letter).width = TEMPLATE_COL_WIDTHS[i];
  });

  await buildKopHeader(wb, ws, header);

  ws.mergeCells("A4:H4");
  ws.getRow(4).height = 14.25;

  ws.mergeCells("A5:H5");
  const periodeCell = ws.getCell("A5");
  periodeCell.value = `Periode : ${header.periode ?? ""}`;
  periodeCell.font = ARIAL_11_BOLD;
  periodeCell.fill = GREY_FILL;
  periodeCell.alignment = { horizontal: "left", vertical: "middle" };
  periodeCell.border = THIN_BORDER as ExcelJS.Borders;
  ws.getRow(5).height = 14.25;
  for (const c of COL_LETTERS) {
    const cell = ws.getCell(`${c}5`);
    cell.fill = GREY_FILL;
    cell.border = THIN_BORDER as ExcelJS.Borders;
  }

  const headers = ["No.", "Judul Informasi", "Klasifikasi", "Pengirim", "Penerima", "Frekuensi", "Metode"];
  const headerAddrs = ["A6", "B6", "C6", "D6", "E6", "F6", "G6"];
  ws.mergeCells("G6:H6");
  headerAddrs.forEach((addr, i) => {
    const cell = ws.getCell(addr);
    cell.value = headers[i];
    cell.font = ARIAL_11_BOLD;
    cell.fill = GREY_FILL;
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.border = THIN_BORDER as ExcelJS.Borders;
  });
  ws.getCell("H6").fill = GREY_FILL;
  ws.getCell("H6").border = THIN_BORDER as ExcelJS.Borders;
  ws.getRow(6).height = 14.25;

  let row = 7;

  const sectionRow = (title: string, withBorder: boolean) => {
    ws.mergeCells(`A${row}:H${row}`);
    const cell = ws.getCell(`A${row}`);
    cell.value = title;
    cell.font = ARIAL_11_BOLD;
    cell.alignment = { horizontal: "left", vertical: "middle" };
    if (withBorder) cell.border = THIN_BORDER as ExcelJS.Borders;
    ws.getRow(row).height = 14.25;
    row += 1;
  };

  const dataRows = (items: KomunikasiItem[]) => {
    padRows(items, MIN_ROWS_PER_SECTION).forEach((item, idx) => {
      ws.mergeCells(`G${row}:H${row}`);
      const noCell = ws.getCell(`A${row}`);
      noCell.value = idx + 1;
      noCell.font = ARIAL_11;
      noCell.alignment = { horizontal: "center", vertical: "middle" };
      noCell.border = THIN_BORDER as ExcelJS.Borders;

      const values = item
        ? [item.judul, item.klasifikasi, item.pengirim, item.penerima, item.frekuensi]
        : ["", "", "", "", ""];
      let longest = 0;
      ["B", "C", "D", "E", "F"].forEach((col, i) => {
        const cell = ws.getCell(`${col}${row}`);
        cell.value = values[i] ?? "";
        cell.font = ARIAL_11;
        cell.alignment = { horizontal: i === 1 ? "center" : "left", vertical: "middle", wrapText: true };
        cell.border = THIN_BORDER as ExcelJS.Borders;
        longest = Math.max(longest, String(values[i] ?? "").length);
      });

      const metodeCell = ws.getCell(`G${row}`);
      metodeCell.value = item?.metode ?? "";
      metodeCell.font = ARIAL_11;
      metodeCell.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
      metodeCell.border = THIN_BORDER as ExcelJS.Borders;
      ws.getCell(`H${row}`).border = THIN_BORDER as ExcelJS.Borders;
      longest = Math.max(longest, String(item?.metode ?? "").length);

      ws.getRow(row).height = Math.max(30, 15 + Math.ceil(longest / 28) * 15);
      row += 1;
    });
  };

  const spacerRows = (n: number) => {
    for (let i = 0; i < n; i++) {
      ws.mergeCells(`G${row}:H${row}`);
      ws.getRow(row).height = 14.25;
      row += 1;
    }
  };

  sectionRow("Komunikasi Internal", true);
  dataRows(internalItems);
  spacerRows(2);
  sectionRow("Komunikasi Eksternal", false);
  dataRows(eksternalItems);
  spacerRows(2);

  const sign = resolveSigners(header, signOpts);
  const tteKiriXls = await fetchTteImageDataUrl(sign.disusunNip, sign.disusunNama);
  const tteKananXls = await fetchTteImageDataUrl(sign.mengetahuiNip, sign.mengetahuiNama);

  ws.getCell(`B${row}`).value = `${sign.city}, ${sign.signDate}`;
  ws.getCell(`B${row}`).font = ARIAL_11;
  ws.getRow(row).height = 14.25;
  row += 2;

  ws.getCell(`B${row}`).value = "Disusun,";
  ws.getCell(`B${row}`).font = ARIAL_11;
  ws.getCell(`B${row}`).alignment = { horizontal: "center" };
  ws.getCell(`F${row}`).value = "Mengetahui,";
  ws.getCell(`F${row}`).font = ARIAL_11;
  ws.getRow(row).height = 14.25;
  row += 1;

  const tteRow = row;
  ws.getRow(tteRow).height = 72;
  const tteKiriOk = addTteImage(wb, ws, tteKiriXls, 2, tteRow);
  const tteKananOk = addTteImage(wb, ws, tteKananXls, 6, tteRow);
  row += 1;

  if (!tteKiriOk || !tteKananOk) {
    ws.getCell(`B${row}`).value = !tteKiriOk
      ? sign.disusunNama ? `(${sign.disusunNama})` : "(.....................................)"
      : "";
    ws.getCell(`B${row}`).font = ARIAL_11;
    ws.getCell(`F${row}`).value = !tteKananOk
      ? sign.mengetahuiNama ? `(${sign.mengetahuiNama})` : "(..................................)"
      : "";
    ws.getCell(`F${row}`).font = ARIAL_11;
    ws.getRow(row).height = 14.25;
    row += 1;

    if ((!tteKiriOk && sign.disusunNip) || (!tteKananOk && sign.mengetahuiNip)) {
      if (!tteKiriOk && sign.disusunNip) {
        ws.getCell(`B${row}`).value = `NIP. ${sign.disusunNip}`;
        ws.getCell(`B${row}`).font = ARIAL_11;
      }
      if (!tteKananOk && sign.mengetahuiNip) {
        ws.getCell(`F${row}`).value = `NIP. ${sign.mengetahuiNip}`;
        ws.getCell(`F${row}`).font = ARIAL_11;
      }
      ws.getRow(row).height = 14.25;
    }
  }

  await downloadWorkbook(wb, `FR-010_Komunikasi_${header.periode || "2022"}.xlsx`);
}
