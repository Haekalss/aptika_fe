import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { fetchDaftarAsetVirtual } from "@/services/smki/daftarAsetVirtualService";
import {
  SavedVirtualizationForm,
  createRow,
  getRowsWithUniqueAssetCodes,
} from "@/components/smki/virtualisasi/virtualisasiTypes";

const border = { style: BorderStyle.SINGLE, size: 4, color: "666666" };
const borders = { top: border, bottom: border, left: border, right: border };
const COL_WIDTHS = [340, 1410, 1710, 2080, 1640, 1510, 2210, 1210, 690];
const HEADINGS = [
  "No",
  "Kode Aset",
  "Nama Instance",
  "Deskripsi",
  "Tipe Virtualisasi",
  "Alamat IP/Hostname",
  "Spesifikasi",
  "Pemilik",
  "Klasifikasi",
];

function makeCell(
  text: string,
  bold = false,
  options: {
    width?: number;
    fontSize?: number;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
  } = {},
) {
  return new TableCell({
    borders,
    width: { size: options.width ?? 1, type: WidthType.DXA },
    margins: { top: 45, bottom: 45, left: 65, right: 65 },
    children: [
      new Paragraph({
        alignment: options.align ?? AlignmentType.LEFT,
        children: [new TextRun({ text, bold, font: "Arial", size: options.fontSize ?? 18 })],
      }),
    ],
  });
}

function buildFormDocxContent(
  form: SavedVirtualizationForm,
  formIndex: number,
  logoData?: Uint8Array,
) {
  const rowsWithUniqueCodes = getRowsWithUniqueAssetCodes(form.rows, form.kodeAset);

  const headerTable = new Table({
    width: { size: 11200, type: WidthType.DXA },
    columnWidths: [1456, 5936, 3808],
    rows: [
      new TableRow({
        height: { value: 1100, rule: "atLeast" },
        children: [
          new TableCell({
            width: { size: 1456, type: WidthType.DXA },
            borders,
            verticalAlign: "center",
            margins: { top: 60, bottom: 60, left: 60, right: 60 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: logoData
                  ? [new ImageRun({ type: "png", data: logoData, transformation: { width: 72, height: 96 } })]
                  : [new TextRun({ text: "DISKOMINFO\nPROVINSI JAWA BARAT", bold: true, font: "Arial", size: 14 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 5936, type: WidthType.DXA },
            borders,
            verticalAlign: "center",
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: "FORMULIR DAFTAR ASET VIRTUALISASI", bold: true, font: "Arial", size: 24 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 3808, type: WidthType.DXA },
            borders,
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
            children: [
              new Table({
                width: { size: 3808, type: WidthType.DXA },
                columnWidths: [1500, 180, 2128],
                rows: [
                  ["No. Dokumen", form.noDokumen],
                  ["No. Revisi", form.noRevisi],
                  ["Tanggal. Berlaku", form.tanggalBerlaku],
                ].map(([label, value]) => new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 1500, type: WidthType.DXA },
                      borders,
                      children: [new Paragraph({ children: [new TextRun({ text: label, font: "Arial", size: 18 })] })],
                    }),
                    new TableCell({
                      width: { size: 180, type: WidthType.DXA },
                      borders,
                      children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: ":", font: "Arial", size: 18 })] })],
                    }),
                    new TableCell({
                      width: { size: 2128, type: WidthType.DXA },
                      borders,
                      children: [new Paragraph({ children: [new TextRun({ text: value || "-", font: "Arial", size: 18 })] })],
                    }),
                  ],
                })),
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const dataTable = new Table({
    width: { size: 12800, type: WidthType.DXA },
    columnWidths: COL_WIDTHS,
    indent: { size: 1800, type: WidthType.DXA },
    rows: [
      new TableRow({
        tableHeader: true,
        children: HEADINGS.map((heading, index) =>
          makeCell(heading, true, { width: COL_WIDTHS[index], fontSize: 17, align: AlignmentType.CENTER }),
        ),
      }),
      ...Array.from({ length: Math.max(10, rowsWithUniqueCodes.length) }, (_, index) => {
        const row = rowsWithUniqueCodes[index] ?? createRow(index + 1);
        const cells = [
          String(index + 1),
          row.kodeAset,
          row.namaInstance,
          row.deskripsi,
          row.tipeVirtualisasi,
          [row.alamat, row.hostname].filter(Boolean).join(" / "),
          row.spesifikasi,
          row.pemilik,
          row.klasifikasi,
        ];
        return new TableRow({
          children: cells.map((value, cellIndex) =>
            makeCell(value, false, {
              width: COL_WIDTHS[cellIndex],
              fontSize: 16,
              align: cellIndex === 0 ? AlignmentType.CENTER : AlignmentType.LEFT,
            }),
          ),
        });
      }),
    ],
  });

  return [
    new Paragraph({ text: "", pageBreakBefore: formIndex > 0, spacing: { after: 0, line: 1 } }),
    headerTable,
    new Paragraph({ text: "", spacing: { after: 260 } }),
    new Paragraph({
      children: [new TextRun({ text: "Informasi Aset TI (Server Fisik)", bold: true, underline: {}, font: "Arial", size: 20 })],
      spacing: { after: 170 },
    }),
    ...[
      `Kode Aset: ${form.kodeAset || ""}`,
      `Nama Aset: ${form.namaAset || ""}`,
      `Lokasi Aset: ${form.lokasiAset || ""}`,
    ].map((text) => new Paragraph({ children: [new TextRun({ text, font: "Arial", size: 18 })], spacing: { after: 190 } })),
    new Paragraph({ text: "", spacing: { after: 220 } }),
    dataTable,
    new Paragraph({ text: "", spacing: { after: 120 } }),
    new Paragraph({
      children: [new TextRun({ text: "Nb. Kode Aset Virtualisasi, dapat diisi dengan format : xxx/VIRT/Nama Unit Kerja", font: "Arial", size: 16 })],
      spacing: { after: 60 },
    }),
    new Paragraph({
      indent: { left: 560 },
      children: [new TextRun({ text: "-      Klasifikasi diisi Rahasia/Internal/Publik", font: "Arial", size: 16 })],
    }),
  ];
}

export async function exportVirtualisasiToDocx(filteredForms: SavedVirtualizationForm[]) {
  const documentsToExport = await Promise.all(
    filteredForms.map((form) => fetchDaftarAsetVirtual(form.id)),
  );

  let logoData: Uint8Array | undefined;
  try {
    const logoResponse = await fetch("/logo-diskominfo-jabar.png");
    if (logoResponse.ok) logoData = new Uint8Array(await logoResponse.arrayBuffer());
  } catch (error) {
    console.warn("Logo Diskominfo tidak dapat dimuat untuk ekspor DOCX.", error);
  }

  const children = documentsToExport.flatMap((form, formIndex) =>
    buildFormDocxContent(form, formIndex, logoData),
  );

  const document = new Document({
    creator: "APTIKA Tools",
    title: "Daftar Aset Virtualisasi FR-035",
    sections: [
      {
        properties: {
          page: {
            size: { width: 16838, height: 11906, orientation: "landscape" },
            margin: { top: 500, bottom: 500, left: 567, right: 567 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(document);
  if (blob.size === 0) throw new Error("File DOCX yang dihasilkan kosong.");
  const url = window.URL.createObjectURL(blob);
  const anchor = window.document.createElement("a");
  anchor.href = url;
  anchor.download = `Daftar_Aset_Virtualisasi_${new Date().toISOString().slice(0, 10)}.docx`;
  anchor.style.display = "none";
  window.document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 10_000);
}
