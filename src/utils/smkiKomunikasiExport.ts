import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { fetchTteImageDataUrl } from "@/services/tteService";
import {
  ExportFR010Options,
  MIN_ROWS_PER_SECTION,
  resolveSigners,
  measureImage,
  padRows,
  loadLogoDataUrl,
  exportKomunikasiToExcel,
} from "@/utils/smkiKomunikasiExcelExport";

export { exportKomunikasiToExcel };
export type { ExportFR010Options };

export async function exportKomunikasiToPdf({
  header,
  internalItems,
  eksternalItems,
  ...signOpts
}: ExportFR010Options): Promise<void> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageWidth - margin * 2;

  const leftW = 30;
  const rightW = 72;
  const centerW = contentW - leftW - rightW;
  const kopH = 28;
  const kopY = margin;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.4);
  doc.rect(margin, kopY, contentW, kopH);
  doc.line(margin + leftW, kopY, margin + leftW, kopY + kopH);
  doc.line(
    margin + leftW + centerW,
    kopY,
    margin + leftW + centerW,
    kopY + kopH
  );

  const metaX = margin + leftW + centerW;
  const metaRowH = kopH / 3;
  doc.line(metaX, kopY + metaRowH, metaX + rightW, kopY + metaRowH);
  doc.line(metaX, kopY + metaRowH * 2, metaX + rightW, kopY + metaRowH * 2);

  const logoDataUrl = await loadLogoDataUrl();
  if (logoDataUrl) {
    try {
      const natSize = await measureImage(logoDataUrl);
      const maxW = leftW - 6;
      const maxH = kopH - 4;
      const scale = Math.min(maxW / natSize.w, maxH / natSize.h);
      const imgW = natSize.w * scale;
      const imgH = natSize.h * scale;
      doc.addImage(
        logoDataUrl,
        "PNG",
        margin + (leftW - imgW) / 2,
        kopY + (kopH - imgH) / 2,
        imgW,
        imgH
      );
    } catch {
      // ignore logo error
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(0, 0, 0);
  doc.text(
    "KOMUNIKASI SMKI",
    margin + leftW + centerW / 2,
    kopY + kopH / 2 + 2,
    { align: "center" }
  );

  const labelX = metaX + 2.5;
  const colonX = metaX + 29;
  const valueX = metaX + 33;
  const valueMaxW = rightW - 35;
  const fitValue = (text: string) => {
    let size = 8.5;
    doc.setFontSize(size);
    while (doc.getTextWidth(text) > valueMaxW && size > 6) {
      size -= 0.5;
      doc.setFontSize(size);
    }
  };

  doc.setFont("helvetica", "normal");
  const metaRows: [string, string, number][] = [
    ["No. Dokumen", String(header.no_dokumen || ""), kopY + 6],
    ["No. Revisi", String(header.no_revisi || ""), kopY + metaRowH + 6],
    [
      "Tanggal Berlaku",
      String(header.tanggal_berlaku || ""),
      kopY + metaRowH * 2 + 6,
    ],
  ];
  for (const [lbl, val, y] of metaRows) {
    doc.setFontSize(8.5);
    doc.text(lbl, labelX, y);
    doc.text(":", colonX, y);
    fitValue(val);
    doc.text(val, valueX, y);
  }

  let curY = kopY + kopH + 3;
  const periodeH = 8;
  doc.setFillColor(208, 206, 206);
  doc.rect(margin, curY, contentW, periodeH, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`Periode : ${header.periode || ""}`, margin + 3, curY + 5.5);

  curY += periodeH + 3;

  const head = [
    "No.",
    "Judul Informasi",
    "Klasifikasi",
    "Pengirim",
    "Penerima",
    "Frekuensi",
    "Metode",
  ];
  const greyFill: [number, number, number] = [208, 206, 206];
  const totalUnits = 5.44 + 24.55 + 13.44 + 21.66 + 20.66 + 25.66 + 30.77;
  const colW = (u: number) => (u / totalUnits) * contentW;

  const columnStyles: Record<number, object> = {
    0: { cellWidth: colW(5.44), halign: "center", valign: "middle" },
    1: { cellWidth: colW(24.55), halign: "left", valign: "middle" },
    2: { cellWidth: colW(13.44), halign: "center", valign: "middle" },
    3: { cellWidth: colW(21.66), halign: "left", valign: "middle" },
    4: { cellWidth: colW(20.66), halign: "left", valign: "middle" },
    5: { cellWidth: colW(25.66), halign: "left", valign: "middle" },
    6: { cellWidth: colW(30.77), halign: "left", valign: "middle" },
  };

  const tableBaseStyle = {
    theme: "grid" as const,
    margin: { left: margin, right: margin },
    headStyles: {
      fillColor: greyFill,
      textColor: [0, 0, 0] as [number, number, number],
      fontStyle: "bold" as const,
      fontSize: 8,
      halign: "center" as const,
      valign: "middle" as const,
      lineWidth: 0.3,
      lineColor: [0, 0, 0] as [number, number, number],
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [0, 0, 0] as [number, number, number],
      cellPadding: 1.8,
      valign: "middle" as const,
      lineWidth: 0.3,
      lineColor: [0, 0, 0] as [number, number, number],
    },
    styles: {
      font: "helvetica" as const,
      overflow: "linebreak" as const,
      lineWidth: 0.3,
      lineColor: [0, 0, 0] as [number, number, number],
    },
  };

  const sectionTitle = (text: string, y: number): number => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.3);
    doc.rect(margin, y, contentW, 7, "FD");
    doc.text(text, margin + 3, y + 5);
    return y + 7;
  };

  const mapRows = (items: ExportFR010Options["internalItems"]) =>
    padRows(items, MIN_ROWS_PER_SECTION).map((item, idx) =>
      item
        ? [
            idx + 1,
            item.judul || "",
            item.klasifikasi || "",
            item.pengirim || "",
            item.penerima || "",
            item.frekuensi || "",
            item.metode || "",
          ]
        : [idx + 1, "", "", "", "", "", ""]
    );

  curY = sectionTitle("Komunikasi Internal", curY);
  autoTable(doc, {
    ...tableBaseStyle,
    startY: curY,
    head: [head],
    body: mapRows(internalItems),
    columnStyles,
  });

  let nextY =
    (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY + 4;
  nextY = sectionTitle("Komunikasi Eksternal", nextY);
  autoTable(doc, {
    ...tableBaseStyle,
    startY: nextY,
    head: [head],
    body: mapRows(eksternalItems),
    columnStyles,
  });

  let sigY =
    (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY + 10;
  if (sigY + 55 > pageHeight - margin) {
    doc.addPage();
    sigY = margin + 12;
  }

  const leftSigX = margin + contentW * 0.1;
  const rightSigX = margin + contentW * 0.58;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);

  const sign = resolveSigners(header, signOpts);
  const tteKiri = await fetchTteImageDataUrl(sign.disusunNip, sign.disusunNama);
  const tteKanan = await fetchTteImageDataUrl(
    sign.mengetahuiNip,
    sign.mengetahuiNama
  );

  doc.text(`${sign.city}, ${sign.signDate}`, leftSigX, sigY);
  sigY += 7;
  doc.text("Disusun,", leftSigX, sigY);
  doc.text("Mengetahui,", rightSigX, sigY);

  const tteH = 34;
  const tteW = 68;
  sigY += 4;
  const tryEmbedTte = async (dataUrl: string | null, x: number) => {
    if (!dataUrl) return false;
    try {
      const nat = await measureImage(dataUrl);
      const w = Math.min(tteW, (tteH * nat.w) / nat.h);
      doc.addImage(dataUrl, "PNG", x, sigY, w, (w * nat.h) / nat.w);
      return nat.w > 1 || nat.h > 1;
    } catch {
      return false;
    }
  };
  const tteKiriOk = await tryEmbedTte(tteKiri, leftSigX);
  const tteKananOk = await tryEmbedTte(tteKanan, rightSigX);
  sigY += tteH + 2;

  if (!tteKiriOk) {
    const namaKiri = sign.disusunNama
      ? `(${sign.disusunNama})`
      : "(.......................................)";
    doc.text(namaKiri, leftSigX - 12, sigY);
  }
  if (!tteKananOk) {
    const namaKanan = sign.mengetahuiNama
      ? `(${sign.mengetahuiNama})`
      : "(..................................)";
    doc.text(namaKanan, rightSigX - 6, sigY);
  }
  sigY += 5;
  if (!tteKiriOk && sign.disusunNip) {
    doc.setFontSize(9);
    doc.text(`NIP. ${sign.disusunNip}`, leftSigX - 12, sigY);
    doc.setFontSize(10);
  }
  if (!tteKananOk && sign.mengetahuiNip) {
    doc.setFontSize(9);
    doc.text(`NIP. ${sign.mengetahuiNip}`, rightSigX - 6, sigY);
    doc.setFontSize(10);
  }

  doc.save(`FR-010_Komunikasi_${header.periode || "2022"}.pdf`);
}

export function exportKomunikasiToCsv(options: ExportFR010Options) {
  void exportKomunikasiToExcel(options);
}
