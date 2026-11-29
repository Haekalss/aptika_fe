import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ScreeningKaryawanItem } from "@/services/api";
import { drawCheckmark, drawDash } from "./smkiScreeningKaryawanPdfSections";
export {
  drawCheckmark,
  drawDash,
  drawConclusionSection,
  drawNotesSection,
  drawSignatureBlock,
} from "./smkiScreeningKaryawanPdfSections";

export const DEFAULT_SCREENING_ITEMS = [
  "Data Identitas (KTP, NPWP, KK)",
  "Tingkat Pendidikan (Ijazah & Sertifikat)",
  "Pemberi Referensi",
  "Pengalaman Kerja Sebelumnya",
  "Catatan lain yang diperlukan",
];

export async function getBase64ImageFromUrl(imageUrl: string): Promise<string | null> {
  try {
    const res = await fetch(imageUrl);
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.warn("Gagal memuat logo untuk PDF:", e);
    return null;
  }
}

export async function drawPdfHeader(
  doc: jsPDF,
  marginX: number,
  contentWidth: number,
  startY: number
): Promise<number> {
  const noDokumen = "FR-012/KOM.03.05/SANDIKAMI/";
  const noRevisi = "1.1";
  const tglBerlaku = "20 Januari 2022";

  const headerHeight = 24;
  const col1Width = 30;
  const col3Width = 76;
  const col2Width = contentWidth - col1Width - col3Width;
  const rowHeight = headerHeight / 3;
  const metaLabelWidth = 26;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);
  doc.rect(marginX, startY, contentWidth, headerHeight);
  doc.line(marginX + col1Width, startY, marginX + col1Width, startY + headerHeight);
  doc.line(
    marginX + col1Width + col2Width,
    startY,
    marginX + col1Width + col2Width,
    startY + headerHeight
  );
  doc.line(
    marginX + col1Width + col2Width,
    startY + rowHeight,
    marginX + contentWidth,
    startY + rowHeight
  );
  doc.line(
    marginX + col1Width + col2Width,
    startY + rowHeight * 2,
    marginX + contentWidth,
    startY + rowHeight * 2
  );
  doc.line(
    marginX + col1Width + col2Width + metaLabelWidth,
    startY,
    marginX + col1Width + col2Width + metaLabelWidth,
    startY + headerHeight
  );

  const logoBase64 =
    (await getBase64ImageFromUrl("/logo-jabar.png")) ||
    (await getBase64ImageFromUrl("/logo-diskominfo-jabar.png"));

  if (logoBase64) {
    try {
      const logoW = 15;
      const logoH = 18;
      const logoX = marginX + (col1Width - logoW) / 2;
      const logoY = startY + (headerHeight - logoH) / 2;
      doc.addImage(logoBase64, "PNG", logoX, logoY, logoW, logoH);
    } catch (e) {
      console.warn("Gagal menyematkan logo ke PDF:", e);
    }
  }

  const titleCenterX = marginX + col1Width + col2Width / 2;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(0, 0, 0);
  doc.text("BERITA ACARA", titleCenterX, startY + 8, { align: "center" });
  doc.setFontSize(8.5);
  doc.text("SCREENING KARYAWAN\nOUTSOURCING", titleCenterX, startY + 14, {
    align: "center",
    lineHeightFactor: 1.25,
  });

  const metaX = marginX + col1Width + col2Width;
  const metaRows = [
    { label: "No. Dokumen", value: noDokumen, y: startY + 5.3 },
    { label: "No. Revisi", value: noRevisi, y: startY + rowHeight + 5.3 },
    { label: "Tanggal Berlaku", value: tglBerlaku, y: startY + rowHeight * 2 + 5.3 },
  ];

  doc.setFontSize(7.5);
  metaRows.forEach((row) => {
    doc.setFont("helvetica", "normal");
    doc.text(row.label, metaX + 2.5, row.y);
    doc.setFont("helvetica", "bold");
    doc.text(row.value, metaX + metaLabelWidth + 2.5, row.y);
  });

  return startY + headerHeight + 5;
}

export function drawEmployeeInfo(
  doc: jsPDF,
  item: ScreeningKaryawanItem,
  marginX: number,
  startY: number,
  formatTanggalIndo: (dateStr?: string | null) => string
): number {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("DATA KARYAWAN OUTSOURCING", marginX, startY);
  const infoTableY = startY + 1.5;
  const infoRowH = 4.6;
  const labelW = 40;
  const colonW = 3.5;

  const infoRows = [
    { label: "Periode Tahun", val: String(item.tahun || "-") },
    { label: "Nama Karyawan", val: item.nama_karyawan || "-" },
    { label: "Jabatan", val: item.jabatan?.nama_jabatan || "-" },
    { label: "Penempatan di Bidang", val: item.bidang?.nama_bidang || "-" },
    { label: "Tanggal Screening", val: formatTanggalIndo(item.tanggal_screening) },
  ];

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  infoRows.forEach((row, i) => {
    const yPos = infoTableY + 3.8 + i * infoRowH;
    doc.text(row.label, marginX, yPos);
    doc.text(":", marginX + labelW, yPos);
    doc.setFont("helvetica", "bold");
    doc.text(row.val, marginX + labelW + colonW, yPos);
    doc.setFont("helvetica", "normal");
  });

  return infoTableY + infoRows.length * infoRowH + 4.5;
}

export function drawChecklistTable(
  doc: jsPDF,
  item: ScreeningKaryawanItem,
  marginX: number,
  startY: number
): number {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("HASIL PEMERIKSAAN DOKUMEN SCREENING", marginX, startY);

  const tableData = DEFAULT_SCREENING_ITEMS.map((title, idx) => {
    const found = item.details?.find((d) => d.id_item === idx + 1);
    const isAda = found ? found.status === "Ada" : false;
    const isTidak = found ? found.status === "Tidak" : false;
    return [
      idx + 1,
      title,
      isAda ? "ada" : "-",
      isTidak ? "tidak" : "-",
      found?.keterangan && found.keterangan !== "-" ? found.keterangan : "-",
      isAda,
      isTidak,
    ];
  });

  autoTable(doc, {
    startY: startY + 2,
    margin: { left: marginX, right: marginX },
    head: [
      [
        { content: "No", styles: { halign: "center", valign: "middle" } },
        { content: "Item Pemeriksaan", styles: { halign: "center", valign: "middle" } },
        { content: "Ada", styles: { halign: "center", valign: "middle" } },
        { content: "Tidak", styles: { halign: "center", valign: "middle" } },
        { content: "Keterangan", styles: { halign: "center", valign: "middle" } },
      ],
    ],
    body: tableData.map((r) => [r[0], r[1], "", "", r[4]]),
    theme: "plain",
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: { top: 1.8, bottom: 1.8, left: 2.5, right: 2.5 },
      lineColor: [0, 0, 0],
      lineWidth: 0.2,
      textColor: [0, 0, 0],
      valign: "middle",
    },
    headStyles: {
      fontStyle: "bold",
      fillColor: [242, 242, 242],
      textColor: [0, 0, 0],
      lineColor: [0, 0, 0],
      lineWidth: 0.25,
      halign: "center",
      minCellHeight: 6.5,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 72 },
      2: { cellWidth: 18, halign: "center" },
      3: { cellWidth: 18, halign: "center" },
      4: { cellWidth: 62 },
    },
    didDrawCell: (data) => {
      if (data.section !== "body") return;
      const rowMeta = tableData[data.row.index];
      if (!rowMeta) return;
      const cx = data.cell.x + data.cell.width / 2;
      const cy = data.cell.y + data.cell.height / 2;

      if (data.column.index === 2) {
        if (rowMeta[5]) drawCheckmark(doc, cx, cy, 2.2, [16, 149, 74]);
        else drawDash(doc, cx, cy, 2);
      } else if (data.column.index === 3) {
        if (rowMeta[6]) drawCheckmark(doc, cx, cy, 2.2, [220, 38, 38]);
        else drawDash(doc, cx, cy, 2);
      }
    },
  });

  // @ts-expect-error - autoTable adds lastAutoTable to doc
  return doc.lastAutoTable.finalY + 4.5;
}
