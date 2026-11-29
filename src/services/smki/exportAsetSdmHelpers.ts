import { AsetSdm, getDaftarAsetSdmAll } from "@/services/smki/daftarAsetSDM";
import type { AsetSdmExportFilters, AsetSdmExportOptions } from "@/services/smki/exportAsetSdm";

export const today = () => new Date().toISOString().slice(0, 10);

/** Lebar kolom B..N pada template (satuan lebar kolom Excel). */
export const COL_W = [4, 35, 24, 10.8, 22.1, 22.3, 13, 11.8, 9, 16.1, 7.1, 29.7, 10.7];
export const COL_W_TOTAL = COL_W.reduce((a, b) => a + b, 0);

export const NOTE_1 =
  "Diisi jika Koordinator maka Managerial, jika Tim Teknis diisi dengan pengelola asset, pengelola risiko, administrator sistem, pengelola apar, dll.";
export const NOTE_2A = "Pelatihan yang bersifat managerial seperti TOGAF, COBIT, Lead Implementer ISO 27001, CAPM dll.";
export const NOTE_2B = "Pelatihan yang bersifat Teknis seperti CCNA, CEH, ECIH, COMPTIA dll.";

export const SINGLE_HEAD = ["No", "Nama", "NIP", "Pangkat/ Golongan", "Jabatan/ TMT", "Unit Kerja"];
export const SUB_HEAD = ["Jabatan di SMKI", "Tanggung Jawab*", "Jenjang", "Jurusan", "Tahun Lulus", "Nama Pelatihan", "Tahun"];

export function titleLines(bidangName?: string): string[] {
  let b = (bidangName || "").trim().toUpperCase();
  if (!b) b = "BIDANG...";
  else if (!b.startsWith("BIDANG")) b = `BIDANG ${b}`;
  return ["DAFTAR SUMBER DAYA MANUSIA", "DISKOMINFO PROVINSI JAWA BARAT", b];
}

export interface Block {
  /** 11 kolom pertama (No .. Tahun Lulus), digabung vertikal sebanyak jumlah pelatihan. */
  cells: string[];
  pel: { nama: string; tahun: string }[];
}

export function toBlocks(items: AsetSdm[]): Block[] {
  return items.map((i, idx) => ({
    cells: [
      String(idx + 1),
      i.nama || "",
      i.nip || "",
      i.pangkat_golongan || "",
      `${i.jabatan || ""}${i.tmt_jabatan_label ? `\nTMT ${i.tmt_jabatan_label}` : ""}`,
      i.unit_kerja && i.unit_kerja !== "-" ? i.unit_kerja : "",
      i.jabatan_smki || "",
      i.tanggung_jawab || "",
      i.jenjang || "",
      i.jurusan || "",
      i.tahun_lulus || "",
    ],
    pel:
      i.pelatihan.length > 0
        ? i.pelatihan.map((p) => ({ nama: p.nama, tahun: String(p.tahun) }))
        : [{ nama: "", tahun: "" }],
  }));
}

export async function fetchItems(options: AsetSdmExportOptions, filters: AsetSdmExportFilters): Promise<AsetSdm[]> {
  const useFilter = options.export_mode === "filtered";

  const res = await getDaftarAsetSdmAll({
    search: useFilter ? filters.search || undefined : undefined,
    pangkat_golongan: useFilter ? filters.pangkat_golongan || undefined : undefined,
    jabatan: useFilter ? filters.jabatan || undefined : undefined,
    unit_kerja_id: useFilter ? filters.unit_kerja_id || undefined : undefined,
    per_page: -1,
  });

  let items = res.data;

  if (options.date_from || options.date_to) {
    items = items.filter((i) => {
      if (!i.tmt_jabatan) return false;
      if (options.date_from && i.tmt_jabatan < options.date_from) return false;
      if (options.date_to && i.tmt_jabatan > options.date_to) return false;
      return true;
    });
  }

  return items;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const estLines = (text: string, width: number) =>
  text
    .split("\n")
    .reduce((s, l) => s + Math.max(1, Math.ceil(l.length / Math.max(1, Math.floor((width - 1) * 0.82)))), 0);

export async function buildDocxBlob(items: AsetSdm[], bidangName?: string): Promise<Blob> {
  const {
    Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun,
    WidthType, AlignmentType, VerticalAlign, ShadingType, BorderStyle, PageOrientation, TableLayoutType,
  } = await import("docx");

  const FONT = "Tahoma";
  const SZ = 14;
  const PORTRAIT_W = 11906;
  const PORTRAIT_H = 16838;
  const MARGIN = 567;
  const USABLE = PORTRAIT_H - MARGIN * 2;
  const unit = USABLE / COL_W_TOTAL;
  const widths = COL_W.map((w) => Math.round(w * unit));

  const line = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
  const borders = { top: line, bottom: line, left: line, right: line };
  const noLine = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const noBorders = { top: noLine, bottom: noLine, left: noLine, right: noLine };

  const paras = (text: string, opts: { bold?: boolean; align?: any; size?: number; color?: string } = {}) =>
    text.split("\n").map(
      (t) =>
        new Paragraph({
          alignment: opts.align ?? AlignmentType.LEFT,
          spacing: { before: 0, after: 0 },
          children: [new TextRun({ text: t, font: FONT, size: opts.size ?? SZ, bold: !!opts.bold, color: opts.color ?? "000000" })],
        })
    );

  const headCell = (text: string, w: number, extra: any = {}) =>
    new TableCell({
      width: { size: w, type: WidthType.DXA },
      borders,
      shading: { type: ShadingType.CLEAR, fill: "00B0F0", color: "auto" },
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 40, bottom: 40, left: 30, right: 30 },
      children: paras(text, { bold: true, align: AlignmentType.CENTER }),
      ...extra,
    });

  const dataCell = (text: string, w: number, center = false, extra: any = {}) =>
    new TableCell({
      width: { size: w, type: WidthType.DXA },
      borders,
      verticalAlign: VerticalAlign.TOP,
      margins: { top: 40, bottom: 40, left: 30, right: 30 },
      children: paras(text, { align: center ? AlignmentType.CENTER : AlignmentType.LEFT }),
      ...extra,
    });

  const sum = (a: number, b: number) => widths.slice(a, b + 1).reduce((x, y) => x + y, 0);

  const head1 = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: [
      ...SINGLE_HEAD.map((t, i) => headCell(t, widths[i], { rowSpan: 2 })),
      headCell("TIM SMKI", sum(6, 7), { columnSpan: 2 }),
      headCell("Pendidikan Terakhir", sum(8, 10), { columnSpan: 3 }),
      headCell("Pelatihan Yang Pernah Diikuti**", sum(11, 12), { columnSpan: 2 }),
    ],
  });
  const head2 = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: SUB_HEAD.map((t, i) => headCell(t, widths[6 + i])),
  });

  const bodyRows: any[] = [];
  toBlocks(items).forEach((b) => {
    const n = b.pel.length;
    b.pel.forEach((p, i) => {
      const cells: any[] = [];
      if (i === 0) {
        b.cells.forEach((t, k) => {
          cells.push(dataCell(t, widths[k], k === 0 || k === 10 || k === 8, n > 1 ? { rowSpan: n } : {}));
        });
      }
      cells.push(dataCell(p.nama, widths[11]));
      cells.push(dataCell(p.tahun, widths[12], true));
      bodyRows.push(new TableRow({ cantSplit: true, children: cells }));
    });
  });

  const table = new Table({
    width: { size: USABLE, type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    rows: [head1, head2, ...bodyRows],
  });

  const noteTable = new Table({
    width: { size: USABLE, type: WidthType.DXA },
    columnWidths: [widths[0] + 400, USABLE - widths[0] - 400],
    layout: TableLayoutType.FIXED,
    borders: { ...noBorders, insideHorizontal: noLine, insideVertical: noLine },
    rows: [
      new TableRow({
        children: [
          new TableCell({ width: { size: widths[0] + 400, type: WidthType.DXA }, borders: noBorders, children: paras("*)", { align: AlignmentType.CENTER }) }),
          new TableCell({ width: { size: USABLE - widths[0] - 400, type: WidthType.DXA }, borders: noBorders, children: paras(NOTE_1) }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({ width: { size: widths[0] + 400, type: WidthType.DXA }, borders: noBorders, children: paras("**)", { align: AlignmentType.CENTER }) }),
          new TableCell({
            width: { size: USABLE - widths[0] - 400, type: WidthType.DXA },
            borders: noBorders,
            children: [...paras(NOTE_2A), ...paras(""), ...paras(NOTE_2B)],
          }),
        ],
      }),
    ],
  });

  const blank = () => new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "", font: FONT, size: SZ })] });

  const doc = new Document({
    styles: { default: { document: { run: { font: FONT, size: SZ } } } },
    sections: [
      {
        properties: {
          page: {
            size: { width: PORTRAIT_W, height: PORTRAIT_H, orientation: PageOrientation.LANDSCAPE },
            margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
          },
        },
        children: [
          ...titleLines(bidangName).map(
            (t) =>
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 0 },
                children: [new TextRun({ text: t, font: FONT, size: 24, bold: true })],
              })
          ),
          blank(),
          table,
          blank(),
          blank(),
          new Paragraph({ spacing: { before: 0, after: 40 }, children: [new TextRun({ text: "Keterangan", font: FONT, size: SZ })] }),
          noteTable,
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}
