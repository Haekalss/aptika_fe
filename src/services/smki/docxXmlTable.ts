// docxXmlTable.ts - Word XML table row and cell manipulation helpers

import { Block, findBlocks, setParagraphText } from "./docxXmlCore";

export function setCellText(xml: string, text: string, rPrOverride?: string, center = false): string {
  const paras: Block[] = findBlocks(xml, "w:p");
  if (!paras.length) return xml;
  const head = xml.slice(0, paras[0].start);
  const tail = xml.slice(paras[paras.length - 1].end);
  return head + setParagraphText(paras[0].xml, text, rPrOverride, center) + tail;
}

export function mapCells(rowXml: string, fn: (index: number, cellXml: string) => string): string {
  const cells = findBlocks(rowXml, "w:tc");
  let out = rowXml;
  for (let i = cells.length - 1; i >= 0; i -= 1) {
    out = out.slice(0, cells[i].start) + fn(i, cells[i].xml) + out.slice(cells[i].end);
  }
  return out;
}

export function mapRows(tableXml: string, fn: (index: number, rowXml: string) => string): string {
  const rows = findBlocks(tableXml, "w:tr");
  let out = tableXml;
  for (let i = rows.length - 1; i >= 0; i -= 1) {
    out = out.slice(0, rows[i].start) + fn(i, rows[i].xml) + out.slice(rows[i].end);
  }
  return out;
}

export function cellSpan(cellXml: string): number {
  const match = /<w:gridSpan\s+w:val="(\d+)"\s*\/>/.exec(cellXml);
  return match ? Number(match[1]) : 1;
}

function applyGridSpanToCell(cellXml: string, span: number): string {
  const spanTag = `<w:gridSpan w:val="${span}"/>`;
  if (/<w:gridSpan\s+w:val="\d+"\s*\/>/.test(cellXml)) {
    return cellXml.replace(/<w:gridSpan\s+w:val="\d+"\s*\/>/, spanTag);
  }
  if (cellXml.includes("<w:tcPr>")) {
    return cellXml.replace("<w:tcPr>", `<w:tcPr>${spanTag}`);
  }
  return cellXml.replace(/(<w:tc(?:\s[^>]*)?>)/, `$1<w:tcPr>${spanTag}</w:tcPr>`);
}

export function mergeCells(rowXml: string, from: number, to: number): string {
  const cells = findBlocks(rowXml, "w:tc");
  if (from < 0 || to >= cells.length || from >= to) return rowXml;

  const span = cells.slice(from, to + 1).reduce((acc, cell) => acc + cellSpan(cell.xml), 0);
  const first = applyGridSpanToCell(cells[from].xml, span);

  let out = rowXml;
  for (let i = to; i > from; i -= 1) {
    out = out.slice(0, cells[i].start) + out.slice(cells[i].end);
  }
  return out.slice(0, cells[from].start) + first + out.slice(cells[from].end);
}

export function setCellTextAt(rowXml: string, index: number, text: string): string {
  return mapCells(rowXml, (i, cell) => (i === index ? setCellText(cell, text) : cell));
}
