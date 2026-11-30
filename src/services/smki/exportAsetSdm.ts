import { AsetSdm } from "@/services/smki/daftarAsetSDM";
import {
  COL_W,
  COL_W_TOTAL,
  NOTE_1,
  NOTE_2A,
  NOTE_2B,
  SINGLE_HEAD,
  SUB_HEAD,
  buildDocxBlob,
  downloadBlob,
  estLines,
  fetchItems,
  titleLines,
  toBlocks,
  today,
} from "@/services/smki/exportAsetSdmHelpers";

export { buildDocxBlob };

export type AsetSdmExportFormat = "xlsx" | "pdf" | "docx";

export interface AsetSdmExportOptions {
  export_mode: "all" | "filtered";
  format: AsetSdmExportFormat;
  date_from?: string; // filter TMT Jabatan (YYYY-MM-DD)
  date_to?: string;
}

export interface AsetSdmExportFilters {
  search?: string;
  pangkat_golongan?: string;
  jabatan?: string;
  unit_kerja_id?: string;
}

export async function buildExcelBuffer(items: AsetSdm[], bidangName?: string): Promise<ArrayBuffer> {
  // @ts-ignore: bundel browser exceljs (tanpa dependensi Node)
  const mod: any = await import("exceljs/dist/exceljs.min.js");
  const ExcelJS = mod.default ?? mod;

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Aset SDM Unit Kerja", {
    pageSetup: {
      orientation: "landscape",
      paperSize: 9,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.7, right: 0.7, top: 0.75, bottom: 0.75, header: 0.3, footer: 0.3 },
    },
  });

  const FONT = { name: "Tahoma", size: 12 };
  const thin = { style: "thin", color: { argb: "FF000000" } };
  const BORDER = { top: thin, left: thin, bottom: thin, right: thin };
  const LINE = 15.6;

  ws.getColumn(1).width = 4.1;
  COL_W.forEach((w, i) => (ws.getColumn(i + 2).width = w));
  ws.getColumn(15).width = 10.6;

  ws.getRow(1).height = LINE;
  ws.mergeCells("B2:N2");
  ws.getCell("B2").value = titleLines(bidangName).join("\n");
  ws.getCell("B2").font = { ...FONT, bold: true };
  ws.getCell("B2").alignment = { horizontal: "center", wrapText: true };
  ws.getRow(2).height = 46.5;
  ws.mergeCells("B3:N3");
  ws.getRow(3).height = LINE;
  ws.getRow(4).height = LINE;

  const headFill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF00B0F0" } };
  for (let r = 5; r <= 6; r++) {
    for (let c = 2; c <= 14; c++) {
      const cell = ws.getCell(r, c);
      cell.fill = headFill;
      cell.border = BORDER;
      cell.font = { ...FONT, bold: true, color: { argb: "FF000000" } };
      cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    }
  }
  SINGLE_HEAD.forEach((label, i) => {
    ws.mergeCells(5, 2 + i, 6, 2 + i);
    ws.getCell(5, 2 + i).value = label;
  });
  ws.mergeCells("H5:I5");
  ws.getCell("H5").value = "TIM SMKI";
  ws.mergeCells("J5:L5");
  ws.getCell("J5").value = "Pendidikan Terakhir";
  ws.mergeCells("M5:N5");
  ws.getCell("M5").value = "Pelatihan Yang Pernah Diikuti**";
  SUB_HEAD.forEach((label, i) => (ws.getCell(6, 8 + i).value = label));
  ws.getRow(5).height = LINE;
  ws.getRow(6).height = 45;

  let r = 7;
  toBlocks(items).forEach((b) => {
    const n = b.pel.length;
    let need = LINE;
    b.cells.forEach((t, k) => {
      need = Math.max(need, estLines(t, COL_W[k]) * LINE);
    });
    const share = Math.ceil(need / n);

    for (let i = 0; i < n; i++) {
      const row = r + i;
      const h = Math.max(LINE, share, estLines(b.pel[i].nama, COL_W[11]) * LINE);
      ws.getRow(row).height = h;

      for (let c = 2; c <= 14; c++) {
        const cell = ws.getCell(row, c);
        cell.font = FONT;
        cell.border = BORDER;
        cell.alignment = {
          horizontal: c === 2 || c === 13 || c === 14 || c === 12 ? "center" : "left",
          vertical: "top",
          wrapText: true,
        };
      }
      ws.getCell(row, 13).value = b.pel[i].nama;
      ws.getCell(row, 14).value = b.pel[i].tahun;
      ws.getCell(row, 13).alignment = { horizontal: "left", vertical: "top", wrapText: true };
    }

    b.cells.forEach((t, k) => {
      const cell = ws.getCell(r, 2 + k);
      cell.value = t;
      if (k === 2) cell.numFmt = "@";
      if (n > 1) ws.mergeCells(r, 2 + k, r + n - 1, 2 + k);
    });

    r += n;
  });

  const kRow = r + 3;
  ws.getRow(kRow).height = 15.75;
  ws.getCell(kRow, 2).value = "Keterangan";
  ws.getCell(kRow, 2).font = FONT;
  ws.getCell(kRow, 2).alignment = { horizontal: "center", vertical: "middle" };

  const note = (row: number, mark: string, lines: string[], height: number) => {
    ws.getRow(row).height = height;
    ws.getCell(row, 2).value = mark;
    ws.getCell(row, 2).font = FONT;
    ws.getCell(row, 2).alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    ws.mergeCells(row, 3, row, 14);
    ws.getCell(row, 3).value = lines.join("\n");
    ws.getCell(row, 3).font = FONT;
    ws.getCell(row, 3).alignment = { vertical: "middle", wrapText: true };
  };
  note(kRow + 1, "*)", [NOTE_1], 20);
  note(kRow + 2, "**)", [NOTE_2A, "", NOTE_2B], 63);

  return wb.xlsx.writeBuffer();
}

export async function buildPdfDoc(items: AsetSdm[], bidangName?: string) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const M = 8;
  const usable = pageW - M * 2;
  const mm = COL_W.map((w) => (w / COL_W_TOTAL) * usable);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  titleLines(bidangName).forEach((line, i) => doc.text(line, pageW / 2, 12 + i * 5.5, { align: "center" }));

  const hs = { halign: "center", valign: "middle", fontStyle: "bold" } as const;
  const head = [
    [
      ...SINGLE_HEAD.map((c) => ({ content: c, rowSpan: 2, styles: hs })),
      { content: "TIM SMKI", colSpan: 2, styles: hs },
      { content: "Pendidikan Terakhir", colSpan: 3, styles: hs },
      { content: "Pelatihan Yang Pernah Diikuti**", colSpan: 2, styles: hs },
    ],
    SUB_HEAD.map((c) => ({ content: c, styles: hs })),
  ];

  const body: any[][] = [];
  toBlocks(items).forEach((b) => {
    const n = b.pel.length;
    b.pel.forEach((p, i) => {
      const row: any[] = [];
      if (i === 0) {
        b.cells.forEach((c, k) => {
          row.push({
            content: c,
            rowSpan: n,
            styles: { halign: k === 0 || k === 8 || k === 10 ? "center" : "left", valign: "top" },
          });
        });
      }
      row.push({ content: p.nama, styles: { halign: "left", valign: "top" } });
      row.push({ content: p.tahun, styles: { halign: "center", valign: "top" } });
      body.push(row);
    });
  });

  const columnStyles: Record<number, any> = {};
  mm.forEach((w, i) => (columnStyles[i] = { cellWidth: w }));

  autoTable(doc, {
    startY: 30,
    head: head as any,
    body,
    theme: "grid",
    margin: { left: M, right: M, top: 10, bottom: 10 },
    tableWidth: usable,
    styles: { font: "helvetica", fontSize: 6.5, cellPadding: 1.2, textColor: 0, lineColor: 0, lineWidth: 0.2, overflow: "linebreak" },
    headStyles: { fillColor: [0, 176, 240], textColor: 0, lineColor: 0, lineWidth: 0.2 },
    columnStyles,
  });

  let y = ((doc as any).lastAutoTable?.finalY ?? 30) + 10;
  if (y + 30 > pageH - 8) {
    doc.addPage();
    y = 14;
  }
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("Keterangan", M, y);
  y += 5;
  doc.text("*)", M + 4, y, { align: "center" });
  const nx = M + 10;
  const nw = usable - 10;
  const l1 = doc.splitTextToSize(NOTE_1, nw) as string[];
  doc.text(l1, nx, y);
  y += l1.length * 3.6 + 2;
  doc.text("**)", M + 4, y, { align: "center" });
  const l2 = doc.splitTextToSize(NOTE_2A, nw) as string[];
  doc.text(l2, nx, y);
  y += l2.length * 3.6 + 3.6;
  const l3 = doc.splitTextToSize(NOTE_2B, nw) as string[];
  doc.text(l3, nx, y);

  return doc;
}

/** Mengembalikan jumlah baris yang diekspor. */
export async function exportAsetSdm(
  options: AsetSdmExportOptions,
  filters: AsetSdmExportFilters,
  bidangName?: string
): Promise<number> {
  const items = await fetchItems(options, filters);

  if (items.length === 0) {
    throw new Error("Tidak ada data aset SDM yang cocok untuk diekspor.");
  }

  if (options.format === "pdf") {
    const doc = await buildPdfDoc(items, bidangName);
    doc.save(`FR-029_Formulir_Daftar_Aset_SDM_${today()}.pdf`);
  } else if (options.format === "docx") {
    const blob = await buildDocxBlob(items, bidangName);
    downloadBlob(blob, `FR-029_Formulir_Daftar_Aset_SDM_${today()}.docx`);
  } else {
    const buf = await buildExcelBuffer(items, bidangName);
    downloadBlob(
      new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      `FR-029_Formulir_Daftar_Aset_SDM_${today()}.xlsx`
    );
  }

  return items.length;
}
