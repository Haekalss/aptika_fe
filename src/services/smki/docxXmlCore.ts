// docxXmlCore.ts - Core Word XML manipulation functions

export * from "./docxXmlTable";

export const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const TAG_DELIMITERS = new Set([">", "/", " ", "\n", "\r", "\t"]);

export function formatTanggal(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value);
  return `${String(d.getDate()).padStart(2, "0")} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

export function box(on: boolean): string {
  return on ? "☒" : "☐";
}

export const TANDA_RPR =
  '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/>' +
  '<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>';

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function unescapeXml(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

export interface Block {
  start: number;
  end: number;
  xml: string;
}

export function tagStart(xml: string, tag: string, from = 0): number {
  let i = from;
  while (i < xml.length) {
    i = xml.indexOf(`<${tag}`, i);
    if (i < 0) return -1;
    if (TAG_DELIMITERS.has(xml[i + tag.length + 1])) return i;
    i += 1;
  }
  return -1;
}

function stepNestedTag(xml: string, tag: string, closeTag: string, cursor: number): { nextPos: number; delta: number } {
  const nextOpen = tagStart(xml, tag, cursor);
  const nextClose = xml.indexOf(closeTag, cursor);
  if (nextClose < 0) return { nextPos: -1, delta: 0 };

  if (nextOpen >= 0 && nextOpen < nextClose) {
    const g = xml.indexOf(">", nextOpen);
    if (g < 0) return { nextPos: -1, delta: 0 };
    const delta = xml[g - 1] === "/" ? 0 : 1;
    return { nextPos: g + 1, delta };
  }

  return { nextPos: nextClose + closeTag.length, delta: -1 };
}

function findMatchingTagEnd(xml: string, tag: string, closeTag: string, fromPos: number): number {
  let depth = 1;
  let cursor = fromPos;
  while (depth > 0) {
    const step = stepNestedTag(xml, tag, closeTag, cursor);
    if (step.nextPos < 0) return -1;
    depth += step.delta;
    cursor = step.nextPos;
  }
  return cursor;
}

export function findBlocks(xml: string, tag: string): Block[] {
  const blocks: Block[] = [];
  const closeTag = `</${tag}>`;
  let pos = 0;

  while (pos < xml.length) {
    const start = tagStart(xml, tag, pos);
    if (start < 0) break;
    const gt = xml.indexOf(">", start);
    if (gt < 0) break;
    if (xml[gt - 1] === "/") {
      pos = gt + 1;
      continue;
    }

    const end = findMatchingTagEnd(xml, tag, closeTag, gt + 1);
    if (end < 0) break;
    blocks.push({ start, end, xml: xml.slice(start, end) });
    pos = end;
  }

  return blocks;
}

export function paragraphText(xml: string): string {
  const parts: string[] = [];
  const re = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(xml)) !== null) parts.push(unescapeXml(match[1]));
  return parts.join("");
}

function extractOptionalMatch(re: RegExp, xml: string, group = 0): string {
  const m = re.exec(xml);
  return m ? (m[group] || "") : "";
}

export function setParagraphText(xml: string, text: string, rPrOverride?: string, center = false): string {
  const open = /^<w:p(?:\s[^>]*)?>/.exec(xml);
  if (!open) return xml;
  const rawPPr = extractOptionalMatch(/<w:pPr>[\s\S]*?<\/w:pPr>/, xml, 0);
  const rawRPr = extractOptionalMatch(/<w:r(?:\s[^>]*)?>\s*(<w:rPr>[\s\S]*?<\/w:rPr>)/, xml, 1);
  const rPrXml = rPrOverride !== undefined ? rPrOverride : rawRPr;
  const pPrXml = center ? ensureCenterPPrHelper(rawPPr) : rawPPr;
  const textNode = text ? `<w:t xml:space="preserve">${escapeXml(text)}</w:t>` : "";
  return `${open[0]}${pPrXml}<w:r>${rPrXml}${textNode}</w:r></w:p>`;
}

function ensureCenterPPrHelper(pPr: string): string {
  const inner = pPr
    .replace(/^<w:pPr>/, "")
    .replace(/<\/w:pPr>$/, "")
    .replace(/<w:jc\b[^>]*\/>/g, "");
  const jc = '<w:jc w:val="center"/>';
  if (/<w:rPr[\s>]/.test(inner)) {
    return `<w:pPr>${inner.replace(/<w:rPr[\s>]/, `${jc}$&`)}</w:pPr>`;
  }
  return `<w:pPr>${inner}${jc}</w:pPr>`;
}

export function replaceInTextBlocks(xml: string, search: string, replacement: string): string | null {
  let done = false;
  const re = /<w:t(\s[^>]*)?>([\s\S]*?)<\/w:t>/g;
  const out = xml.replace(re, (full, _attrs: string | undefined, text: string) => {
    if (done) return full;
    const raw = unescapeXml(text);
    if (!raw.includes(search)) return full;
    done = true;
    const openTag = full.slice(0, full.indexOf(">") + 1);
    const newOpen = /\bxml:space=/.test(openTag)
      ? openTag
      : openTag.replace("<w:t", '<w:t xml:space="preserve"');
    return `${newOpen}${escapeXml(raw.replace(search, replacement))}</w:t>`;
  });
  return done ? out : null;
}

export function transformParagraphs(
  xml: string,
  transform: (paragraphXml: string) => string | null,
  limit = 1,
): string {
  const paras = findBlocks(xml, "w:p");
  let out = xml;
  let delta = 0;
  let done = 0;

  for (const para of paras) {
    if (done >= limit) break;
    const next = transform(para.xml);
    if (next === null) continue;
    out = out.slice(0, para.start + delta) + next + out.slice(para.end + delta);
    delta += next.length - (para.end - para.start);
    done += 1;
  }

  return out;
}

export function replaceInParagraphsRegex(xml: string, pattern: RegExp, replacement: string, limit = 1): string {
  return transformParagraphs(
    xml,
    (para) => {
      const text = paragraphText(para);
      if (!pattern.test(text)) return null;
      pattern.lastIndex = 0;
      const next = text.replace(pattern, replacement);
      pattern.lastIndex = 0;
      return setParagraphText(para, next);
    },
    limit,
  );
}

export function replaceInParagraphs(xml: string, search: string, replacement: string, limit = 1): string {
  return transformParagraphs(
    xml,
    (para) => {
      const text = paragraphText(para);
      if (!text.includes(search)) return null;
      return setParagraphText(para, text.replace(search, replacement));
    },
    limit,
  );
}
