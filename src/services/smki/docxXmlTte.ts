// docxXmlTte.ts - TTE Image resolution and embedding utilities
import { api } from "@/services/api";

export function drawingXml(rId: string, docPrId: number, cx: number, cy: number): string {
  return (
    `<w:drawing>` +
    `<wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">` +
    `<wp:extent cx="${cx}" cy="${cy}"/>` +
    `<wp:effectExtent l="0" t="0" r="0" b="0"/>` +
    `<wp:docPr id="${docPrId}" name="tte.png"/>` +
    `<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"/></wp:cNvGraphicFramePr>` +
    `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">` +
    `<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<pic:nvPicPr><pic:cNvPr id="${docPrId}" name="tte.png"/><pic:cNvPicPr/></pic:nvPicPr>` +
    `<pic:blipFill><a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
    `</pic:pic>` +
    `</a:graphicData>` +
    `</a:graphic>` +
    `</wp:inline>` +
    `</w:drawing>`
  );
}

export function ensureCenterPPr(pPr?: string): string {
  const inner = (pPr ?? "")
    .replace(/^<w:pPr>/, "")
    .replace(/<\/w:pPr>$/, "")
    .replace(/<w:jc\b[^>]*\/>/g, "");
  const jc = '<w:jc w:val="center"/>';
  if (/<w:rPr[\s>]/.test(inner)) {
    return `<w:pPr>${inner.replace(/<w:rPr[\s>]/, `${jc}$&`)}</w:pPr>`;
  }
  return `<w:pPr>${inner}${jc}</w:pPr>`;
}

export function setParagraphImage(xml: string, contentXml: string): string {
  const open = /^<w:p(?:\s[^>]*)?>/.exec(xml);
  if (!open) return xml;
  const pPr = /<w:pPr>[\s\S]*?<\/w:pPr>/.exec(xml);
  return `${open[0]}${ensureCenterPPr(pPr?.[0])}<w:r>${contentXml}</w:r></w:p>`;
}

export async function fetchTteImageBytes(nip?: string | null, nama?: string | null): Promise<Uint8Array | null> {
  if (!nip && !nama) return null;
  try {
    const res = await api.get("/tte/resolve/image", {
      params: { qr: "0", ...(nip ? { nip } : {}), ...(nama ? { nama } : {}) },
      responseType: "blob",
    });
    const buf = await (res.data as Blob).arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

export function pngDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 24 || bytes[0] !== 0x89 || bytes[1] !== 0x50) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16, false), height: view.getUint32(20, false) };
}
