import type JSZip from "jszip";
import type {
  Fr021Evaluasi,
  Fr021Master,
  Fr021Penilaian,
} from "@/services/smki/evaluasiPenyedia.types";
import {
  box,
  TANDA_RPR,
  findBlocks,
  paragraphText,
  setParagraphText,
  replaceInTextBlocks,
  transformParagraphs,
  replaceInParagraphsRegex,
  replaceInParagraphs,
  setCellText,
  mapCells,
  mapRows,
  drawingXml,
  setParagraphImage,
  fetchTteImageBytes,
  pngDimensions,
} from "./docxXmlUtils";

export function fillSifatPekerjaanRow(row: string, record: Fr021Evaluasi): string {
  return mapCells(row, (ci, cell) => {
    if (ci === 0) {
      return transformParagraphs(
        cell,
        (para) => {
          const text = paragraphText(para);
          if (text.includes("Pengadaan Baru")) {
            return replaceInTextBlocks(para, "□", box(record.sifat_pekerjaan === "pengadaan_baru"));
          }
          if (text.includes("Maintenance")) {
            return replaceInTextBlocks(para, "□", box(record.sifat_pekerjaan === "maintenance_perawatan"));
          }
          return null;
        },
        2,
      );
    }
    if (ci === 1 && record.sifat_pekerjaan === "lainnya") {
      const lainnya = record.sifat_pekerjaan_lainnya?.trim() ?? "";
      return transformParagraphs(cell, (para) =>
        paragraphText(para).includes("Lainnya") ? setParagraphText(para, `☒ Lainnya : ${lainnya}`) : null,
      );
    }
    return cell;
  });
}

export function fillKriteriaPenilaianRow(
  row: string,
  record: Fr021Evaluasi,
  penilaian: Fr021Penilaian[],
  kolomDariSkor: (skor: number) => number,
): string {
  return mapCells(row, (ci, cell) => {
    if (ci !== 0) return cell;
    const nested = findBlocks(cell, "w:tbl");
    if (!nested.length) return cell;
    const target = nested[0];
    const filled = mapRows(target.xml, (nri, nrow) => {
      if (nri === 0) return nrow;
      if (nri >= 5) {
        return mapCells(nrow, (nci, ncell) =>
          nci === 1 ? setCellText(ncell, record.total_nilai != null ? String(record.total_nilai) : "") : ncell,
        );
      }
      const item = penilaian[nri - 1];
      if (!item) return nrow;
      const kolom = kolomDariSkor(item.skor);
      return mapCells(nrow, (nci, ncell) =>
        nci === kolom ? setCellText(ncell, "√", TANDA_RPR) : ncell,
      );
    });
    return cell.slice(0, target.start) + filled + cell.slice(target.end);
  });
}

export function fillRekomendasiRow(
  row: string,
  tanggalEval: string,
  master: Fr021Master | undefined,
  aktifKategori: (kategori: string) => boolean,
): string {
  return mapCells(row, (ci, cell) => {
    if (ci !== 0) return cell;

    let out = replaceInParagraphsRegex(
      cell,
      /…{3,}\.*/,
      `${tanggalEval ? tanggalEval + " " : "……………………………………...."}`,
    );

    out = replaceInParagraphs(
      out,
      "□ Kurang memuaskan (0 - 280 Point)",
      `${box(aktifKategori("kurang memuaskan"))} Kurang memuaskan (0 - 280 Point)`,
    );
    out = replaceInParagraphs(
      out,
      "□ Cukup memuaskan (281 - 360 Point)",
      `${box(aktifKategori("cukup memuaskan"))} Cukup memuaskan (281 - 360 Point)`,
    );
    out = replaceInParagraphs(
      out,
      "□ Memuaskan (361 - 400 Point)",
      `${box(aktifKategori("memuaskan"))} Memuaskan (361 - 400 Point)`,
    );

    const nested = findBlocks(out, "w:tbl");
    if (!nested.length) return out;
    const target = nested[0];
    const filled = mapRows(target.xml, (nri, nrow) => {
      if (nri === 0) return nrow;
      const kategori = ["kurang memuaskan", "cukup memuaskan", "memuaskan"][nri - 1] ?? "";
      const rentang = master?.rekomendasi?.find(
        (item) => item.kategori.trim().toLowerCase() === kategori,
      );
      return mapCells(nrow, (nci, ncell) => {
        if (nci === 1 && rentang) {
          return setCellText(ncell, `${rentang.kategori} (${rentang.nilai_min} - ${rentang.nilai_max} Point)`);
        }
        if (nci === 2) {
          return setCellText(ncell, box(aktifKategori(kategori)), TANDA_RPR);
        }
        return ncell;
      });
    });
    return out.slice(0, target.start) + filled + out.slice(target.end);
  });
}

function nextRId(rels: string): string {
  const ids = [...rels.matchAll(/Id="rId(\d+)"/g)].map((m) => parseInt(m[1], 10));
  return `rId${ids.length ? Math.max(...ids) + 1 : 1}`;
}

export async function attachTteImages(zip: JSZip, record: Fr021Evaluasi) {
  const imgEval = await fetchTteImageBytes(record.ttd_evaluator_nip, record.ttd_evaluator_nama);
  const imgAdmin = await fetchTteImageBytes(record.ttd_admin_nip, record.ttd_admin_nama);

  let rIdEval: string | null = null;
  let rIdAdmin: string | null = null;
  const relsPath = "word/_rels/document.xml.rels";
  const relsFile = zip.file(relsPath);
  let relsXml = relsFile ? await relsFile.async("string") : "";

  if (imgEval) {
    zip.file("word/media/tte_eval.png", imgEval);
    rIdEval = nextRId(relsXml);
    relsXml = relsXml.replace(
      "</Relationships>",
      `<Relationship Id="${rIdEval}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/tte_eval.png"/></Relationships>`,
    );
  }
  if (imgAdmin) {
    zip.file("word/media/tte_admin.png", imgAdmin);
    rIdAdmin = nextRId(relsXml);
    relsXml = relsXml.replace(
      "</Relationships>",
      `<Relationship Id="${rIdAdmin}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/tte_admin.png"/></Relationships>`,
    );
  }
  zip.file(relsPath, relsXml);

  return { rIdEval, rIdAdmin, imgEval, imgAdmin };
}

export function fillSignatureTable(
  xml: string,
  record: Fr021Evaluasi,
  tte: { rIdEval: string | null; rIdAdmin: string | null; imgEval: Uint8Array | null; imgAdmin: Uint8Array | null },
): string {
  const placeholder = "(………………………………..)";
  const tablesAfter = findBlocks(xml, "w:tbl");
  if (!tablesAfter.length) return xml;

  const t2 = tablesAfter[0];
  const rows = findBlocks(t2.xml, "w:tr");
  const sigRowIndex = rows.length - 1;

  const newSig = mapRows(t2.xml, (ri, row) => {
    if (ri !== sigRowIndex) return row;
    return mapCells(row, (ci, cell) => {
      const isEvaluator = ci === 0;
      if (!isEvaluator && ci !== 2) return cell;

      const signerNip = isEvaluator ? record.ttd_evaluator_nip : record.ttd_admin_nip;
      const signerNama = isEvaluator ? record.ttd_evaluator_nama : record.ttd_admin_nama;
      const rId = isEvaluator ? tte.rIdEval : tte.rIdAdmin;
      const img = isEvaluator ? tte.imgEval : tte.imgAdmin;
      const dims = img ? pngDimensions(img) : null;

      return transformParagraphs(cell, (para) => {
        if (!paragraphText(para).includes(placeholder)) return null;
        if (rId && dims) {
          const width = 270;
          const height = Math.max(1, Math.round((width * dims.height) / dims.width));
          return setParagraphImage(
            para,
            drawingXml(rId, isEvaluator ? 10 : 11, width * 9525, height * 9525),
          );
        }
        if (signerNama) return setParagraphText(para, `(${signerNama})`, undefined, true);
        if (signerNip) return setParagraphText(para, `(${signerNip})`, undefined, true);
        return null;
      });
    });
  });

  return xml.slice(0, t2.start) + newSig + xml.slice(t2.end);
}
