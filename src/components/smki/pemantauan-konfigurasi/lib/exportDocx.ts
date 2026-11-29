import JSZip from "jszip";
import type { PemantauanDetailDto } from "@/services/smki/pemantauanKonfigurasiService.types";
import { periodeLabel, formatTanggal, hasilLabel } from "../constants";
import {
  baseFilename, belumFinal, fetchTteBytes, itemsRows, mengetahuiSigner, pelaksanaSigner, pngDimensions,
} from "./exportUtils";
/* â•â•â•â•â•â•â•â•â• DOCX â€” post-processing gambar (FR-021 style) â•â•â•â•â•â•â•â•â• */

/** `<w:p>...</w:p>` terluar yang memuat marker â€” paragraf tidak bersarang, cukup regex. */
function replaceParagraphContaining(
  xml: string,
  marker: string,
  replacer: (paragraphXml: string) => string | null,
): string {
  const re = /<w:p\b[^>]*>[\s\S]*?<\/w:p>/g;
  return xml.replace(re, (whole) => {
    if (!whole.includes(marker)) return whole;
    const next = replacer(whole);
    return next ?? ""; // null = hapus paragraf
  });
}

function drawingXml(rId: string, docPrId: number, cx: number, cy: number): string {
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

function imageParagraphXml(rId: string, docPrId: number, cx: number, cy: number): string {
  return (
    `<w:p><w:pPr><w:spacing w:after="60"/><w:jc w:val="center"/></w:pPr>` +
    `<w:r>${drawingXml(rId, docPrId, cx, cy)}</w:r></w:p>`
  );
}

function missingTteParagraphXml(): string {
  return (
    `<w:p><w:pPr><w:spacing w:after="60"/><w:jc w:val="center"/></w:pPr>` +
    `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:i/><w:sz w:val="16"/><w:szCs w:val="16"/><w:color w:val="666666"/></w:rPr>` +
    `<w:t xml:space="preserve">(TTE tidak tersedia)</w:t></w:r></w:p>`
  );
}

function nextRId(rels: string): string {
  const ids = [...rels.matchAll(/Id="rId(\d+)"/g)].map((m) => parseInt(m[1], 10));
  return `rId${ids.length ? Math.max(...ids) + 1 : 1}`;
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• DOCX (template-driven) â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
export async function unduhDocx(p: PemantauanDetailDto): Promise<void> {
  // @ts-expect-error dynamic optional package
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const PizZip = (await import("pizzip")).default as any;
  // @ts-expect-error dynamic optional package
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Docxtemplater = (await import("docxtemplater")).default as any;

  const res = await fetch("/templates/FR-048_Pemantauan_Manajemen_Konfigurasi.docx");
  if (!res.ok) throw new Error("Template dokumen tidak ditemukan.");
  const buf = await res.arrayBuffer();
  const zip = new PizZip(buf);

  const signedPelaksana = Boolean(p.tanggalTtdPelaksana);
  const signedMengetahui = Boolean(p.tanggalTtdAdmin);
  const [imgPelaksana, imgMengetahui] = await Promise.all([
    signedPelaksana ? fetchTteBytes(pelaksanaSigner(p)) : Promise.resolve(null),
    signedMengetahui ? fetchTteBytes(mengetahuiSigner(p)) : Promise.resolve(null),
  ]);

  const doc = new Docxtemplater(zip, { delimiters: { start: "{{", end: "}}" } });
  doc.render({
    noFormulir: p.noFormulir || "-",
    noRevisi: p.noRevisi || "-",
    tanggalBerlaku: formatTanggal(p.tanggalBerlaku),
    tanggalPemantauan: formatTanggal(p.tanggalPemantauan),
    periode: `${p.periode} (${periodeLabel(p.periode)})`,
    jenisKonfigurasiNama: p.jenisKonfigurasiNama,
    objekList: p.objekList.map((o) => o.objekNama).join(", ") || "-",
    pelaksanaNama: pelaksanaSigner(p) ?? "-",
    catatanTindakLanjut: p.catatanTindakLanjut || "â€”",
    tanggalTtdPelaksana: p.tanggalTtdPelaksana
      ? formatTanggal(p.tanggalTtdPelaksana)
      : "............................",
    tidakFinal: belumFinal(p),
    hasilLabel: hasilLabel(p.hasil),
    jumlahSesuai: p.jumlahSesuai,
    jumlahTidakSesuai: p.jumlahTidakSesuai,
    ttdPelaksanaSigned: signedPelaksana,
    ttdMengetahuiSigned: signedMengetahui,
    items: itemsRows(p),
  });

  // â”€â”€ Post-process: sisipkan gambar TTE (pola FR-021) â”€â”€
  const outBytes: Uint8Array = doc.getZip().generate({ type: "uint8array", compression: "DEFLATE" });
  const jszip = await JSZip.loadAsync(outBytes);

  const docFile = jszip.file("word/document.xml");
  if (!docFile) throw new Error("Template dokumen tidak valid (document.xml hilang).");
  let xml = await docFile.async("string");

  const relsPath = "word/_rels/document.xml.rels";
  const relsFile = jszip.file(relsPath);
  let relsXml = relsFile ? await relsFile.async("string") : "<Relationships/>";

  const images: Array<{ marker: string; bytes: Uint8Array | null; signed: boolean; docPrId: number; mediaName: string }> = [
    { marker: "TTE_IMG_PELAKSANA", bytes: imgPelaksana, signed: signedPelaksana, docPrId: 10, mediaName: "tte_pelaksana.png" },
    { marker: "TTE_IMG_MENGETAHUI", bytes: imgMengetahui, signed: signedMengetahui, docPrId: 11, mediaName: "tte_mengetahui.png" },
  ];

  for (const img of images) {
    if (img.signed && img.bytes) {
      const dims = pngDimensions(img.bytes);
      const widthPx = 235;
      const heightPx = dims ? Math.max(1, Math.round((widthPx * dims.height) / dims.width)) : 106;
      const cx = widthPx * 9525;
      const cy = heightPx * 9525;

      const rId = nextRId(relsXml);
      relsXml = relsXml.replace(
        "</Relationships>",
        `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${img.mediaName}"/></Relationships>`,
      );
      jszip.file(`word/media/${img.mediaName}`, img.bytes);

      xml = replaceParagraphContaining(xml, img.marker, () =>
        imageParagraphXml(rId, img.docPrId, cx, cy),
      );
    } else if (img.signed) {
      // TTE sudah "ditandatangani" tapi resolver gagal/tidak tersedia.
      xml = replaceParagraphContaining(xml, img.marker, () => missingTteParagraphXml());
    } else {
      // Belum ditandatangani: marker dihapus, paragraf {{^signed}} merender fallback.
      xml = replaceParagraphContaining(xml, img.marker, () => null);
    }
  }

  jszip.file("word/document.xml", xml);
  jszip.file(relsPath, relsXml);

  const blob = await jszip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${baseFilename(p)}.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
