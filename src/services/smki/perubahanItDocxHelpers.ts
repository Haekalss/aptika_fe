import { formatTanggal, type SpesimenTte } from "@/services/smki/perubahanIt";

export const COLS = [3534, 1847, 5381];
export const TOTAL = 10762;
export const HEADER_COLS = [1260, 6084, 1204, 250, 1964];
export const NAVY = "1F3864";
export const FONT = "Arial";
export const SYMBOL_FONT = "MS Gothic";

export const val = (v?: string | null) => (v && v.trim() ? v : "");
export const box = (on: boolean) => (on ? "☒" : "☐");
export const today = () => new Date().toISOString().slice(0, 10);

export async function loadLogoBytes(): Promise<Uint8Array> {
  const response = await fetch("/logo-diskominfo-jabar.png");
  if (!response.ok) {
    throw new Error("Gagal memuat logo Diskominfo Jabar.");
  }
  return new Uint8Array(await response.arrayBuffer());
}

export function createDocxBuilders(docx: typeof import("docx"), logoBytes: Uint8Array) {
  const {
    AlignmentType,
    BorderStyle,
    Header,
    HorizontalPositionRelativeFrom,
    ImageRun,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableLayoutType,
    TableRow,
    TextRun,
    TextWrappingType,
    VerticalAlign,
    VerticalMergeType,
    VerticalPositionRelativeFrom,
    WidthType,
    HeightRule,
  } = docx;

  const single = { style: BorderStyle.SINGLE, size: 4, space: 0, color: "000000" };
  const none = { style: BorderStyle.NONE, size: 0, space: 0, color: "auto" };
  const allBorders = { top: single, bottom: single, left: single, right: single };

  const run = (text: string, o: { bold?: boolean; italics?: boolean; size?: number; color?: string; font?: string } = {}) =>
    new TextRun({
      text,
      bold: o.bold,
      italics: o.italics,
      size: o.size ?? 24,
      color: o.color,
      font: o.font ?? FONT,
    });

  const paras = (text: string, o: { bold?: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType] } = {}) => {
    const lines = text ? text.split("\n") : [""];
    return lines.map(
      (t) =>
        new Paragraph({
          alignment: o.align,
          spacing: { after: 0, line: 240 },
          children: t ? [run(t, { bold: o.bold, size: o.size })] : [],
        })
    );
  };

  const labelCell = (children: any[]) =>
    new TableCell({ width: { size: COLS[0], type: WidthType.DXA }, borders: allBorders, verticalAlign: VerticalAlign.CENTER, children });

  const valueCell = (children: any[]) =>
    new TableCell({ width: { size: COLS[1] + COLS[2], type: WidthType.DXA }, columnSpan: 2, borders: allBorders, verticalAlign: VerticalAlign.CENTER, children });

  const row = (label: any[] | string, value: any[] | string, minHeight = 612) =>
    new TableRow({
      cantSplit: true,
      height: { value: minHeight, rule: HeightRule.ATLEAST },
      children: [
        labelCell(typeof label === "string" ? paras(label, { bold: true }) : label),
        valueCell(typeof value === "string" ? paras(value) : value),
      ],
    });

  const bar = (text: string) =>
    new TableRow({
      cantSplit: true,
      height: { value: 445, rule: HeightRule.ATLEAST },
      children: [
        new TableCell({
          width: { size: TOTAL, type: WidthType.DXA },
          columnSpan: 3,
          borders: allBorders,
          verticalAlign: VerticalAlign.CENTER,
          shading: { type: ShadingType.CLEAR, fill: NAVY, color: "auto" },
          children: [new Paragraph({ spacing: { after: 0, line: 240 }, children: [run(text, { bold: true, color: "FFFFFF" })] })],
        }),
      ],
    });

  const sigCell = (
    width: number,
    span: number | undefined,
    tanggal: string | null,
    judul: string,
    jabatan: string,
    nama: string | null,
    ttd: SpesimenTte | null
  ) =>
    new TableCell({
      width: { size: width, type: WidthType.DXA },
      columnSpan: span,
      borders: allBorders,
      children: [
        ...[`Tanggal: ${tanggal ? formatTanggal(tanggal) : ""}`, judul, jabatan].map(
          (t) =>
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 0, line: 240 },
              run: { font: FONT, size: 20 },
              children: [run(t, { size: 20 })],
            })
        ),
        ttd
          ? new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 120, after: 120, line: 240 },
              children: [
                new ImageRun({ type: ttd.type, data: ttd.bytes, transformation: { width: ttd.width, height: ttd.height } }),
              ],
            })
          : new Paragraph({
              spacing: { after: 240 },
              run: { font: FONT, size: 20 },
              children: [new TextRun({ text: "", break: 5, size: 20, font: FONT })],
            }),
        ...(ttd
          ? []
          : [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 0, line: 240 },
                run: { font: FONT, size: 20 },
                children: [run(`(${nama?.trim() || "……………………………"})`, { size: 20 })],
              }),
            ]),
      ],
    });

  const sigRow = (left: any, right: any) =>
    new TableRow({ cantSplit: true, height: { value: 2700, rule: HeightRule.ATLEAST }, children: [left, right] });

  const hText = (t: string, align?: (typeof AlignmentType)[keyof typeof AlignmentType]) =>
    new Paragraph({ alignment: align, spacing: { after: 0, line: 240 }, run: { font: FONT, size: 16 }, children: [run(t, { size: 16 })] });

  const hCell = (i: number, t: string, align?: (typeof AlignmentType)[keyof typeof AlignmentType]) =>
    new TableCell({ width: { size: HEADER_COLS[i], type: WidthType.DXA }, borders: allBorders, verticalAlign: VerticalAlign.CENTER, children: [hText(t, align)] });

  const hRow = (a: string, c: string, first = false) =>
    new TableRow({
      cantSplit: true,
      height: { value: 445, rule: HeightRule.ATLEAST },
      children: [
        new TableCell({
          width: { size: HEADER_COLS[0], type: WidthType.DXA },
          borders: allBorders,
          verticalMerge: first ? VerticalMergeType.RESTART : VerticalMergeType.CONTINUE,
          children: [
            new Paragraph({
              spacing: { after: 60, line: 240 },
              children: first
                ? [
                    new ImageRun({
                      type: "png",
                      data: logoBytes,
                      transformation: { width: 67, height: 88 },
                      floating: {
                        horizontalPosition: { relative: HorizontalPositionRelativeFrom.COLUMN, offset: 15240 },
                        verticalPosition: { relative: VerticalPositionRelativeFrom.PARAGRAPH, offset: -1270 },
                        wrap: { type: TextWrappingType.NONE },
                        allowOverlap: true,
                      },
                    }),
                  ]
                : [],
            }),
          ],
        }),
        new TableCell({
          width: { size: HEADER_COLS[1], type: WidthType.DXA },
          borders: allBorders,
          verticalMerge: first ? VerticalMergeType.RESTART : VerticalMergeType.CONTINUE,
          verticalAlign: VerticalAlign.CENTER,
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 0, line: 240 },
              run: { font: FONT, size: 28 },
              children: first ? [run("FORMULIR PERMINTAAN PERUBAHAN TI ", { bold: true, size: 28 })] : [],
            }),
          ],
        }),
        hCell(2, a),
        hCell(3, ":", AlignmentType.CENTER),
        hCell(4, c),
      ],
    });

  const buildHeader = (nomorDokumen: string) =>
    new Header({
      children: [
        new Table({
          width: { size: 10762, type: WidthType.DXA },
          columnWidths: HEADER_COLS,
          layout: TableLayoutType.FIXED,
          borders: { top: single, bottom: single, left: single, right: single, insideHorizontal: single, insideVertical: single },
          rows: [hRow("No. Dokumen", nomorDokumen, true), hRow("No. Revisi", "1.1"), hRow("Tanggal Berlaku", "28 April 2022")],
        }),
        new Paragraph({ children: [] }),
      ],
    });

  return { single, none, allBorders, run, paras, row, bar, sigCell, sigRow, buildHeader };
}
