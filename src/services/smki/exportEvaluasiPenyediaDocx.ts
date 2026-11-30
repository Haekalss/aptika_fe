import JSZip from "jszip";
import type {
  Fr021Evaluasi,
  Fr021Master,
  Fr021Penilaian,
} from "@/services/smki/evaluasiPenyedia.types";
import {
  formatTanggal,
  findBlocks,
  replaceInParagraphs,
  mapCells,
  mapRows,
  mergeCells,
  setCellTextAt,
} from "./docxXmlUtils";
import {
  attachTteImages,
  fillKriteriaPenilaianRow,
  fillRekomendasiRow,
  fillSifatPekerjaanRow,
  fillSignatureTable,
} from "./exportEvaluasiPenyediaDocxHelpers";

export async function fillFr021Template(
  record: Fr021Evaluasi,
  master?: Fr021Master,
): Promise<Blob> {
  const res = await fetch("/templates/fr021.docx");
  const buf = await res.arrayBuffer();
  const zip = await JSZip.loadAsync(buf);

  const file = zip.file("word/document.xml");
  if (!file) throw new Error("Template tidak valid");
  let xml = await file.async("string");

  const tables = findBlocks(xml, "w:tbl");
  if (!tables.length) throw new Error("Struktur template tidak dikenali");
  const table = tables[0];

  const tanggalEval = formatTanggal(record.tanggal_evaluasi);
  const tanggalTtdEval = formatTanggal(record.tanggal_ttd_evaluator);
  const rekomAktif = record.rekomendasi;

  const nomorDokumen =
    record.nomor_dokumen?.trim() || master?.template?.nomor_dokumen || "FR-021/KOM.03.05/SANDIKAMI";
  const nomorRevisi = record.nomor_revisi?.trim() || master?.template?.nomor_revisi || "1.1";
  const tanggalBerlakuRaw =
    record.tanggal_berlaku?.trim() || master?.template?.tanggal_berlaku || "07 Juli 2022";
  const tanggalBerlaku = /^\d{4}-\d{2}-\d{2}/.test(tanggalBerlakuRaw)
    ? formatTanggal(tanggalBerlakuRaw)
    : tanggalBerlakuRaw;

  const skala = master?.skala?.length
    ? master.skala
    : [
        { id: 1, label: "Baik", skor: 100 },
        { id: 2, label: "Sedang", skor: 60 },
        { id: 3, label: "Kurang", skor: 10 },
      ];
  const kolomSkor = [...skala].sort((a, b) => b.skor - a.skor);
  function kolomDariSkor(skor: number): number {
    const idx = kolomSkor.findIndex((item) => item.skor === skor);
    return idx >= 0 ? 2 + idx : skor >= 100 ? 2 : skor >= 60 ? 3 : 4;
  }

  const penilaian: Fr021Penilaian[] = [...(record.penilaian ?? [])].sort(
    (a, b) => (a.kriteria?.urutan ?? a.kriteria_id) - (b.kriteria?.urutan ?? b.kriteria_id),
  );

  const aktifKategori = (kategori: string): boolean => {
    const target = kategori.toLowerCase();
    const aktif = rekomAktif?.kategori?.toLowerCase() ?? "";
    if (target === "memuaskan") {
      return aktif.includes("memuaskan") && !aktif.includes("kurang") && !aktif.includes("cukup");
    }
    return aktif.includes(target);
  };

  const newTable = mapRows(table.xml, (ri, row) => {
    if (ri === 0) return setCellTextAt(row, 4, nomorDokumen);
    if (ri === 1) return setCellTextAt(row, 4, nomorRevisi);
    if (ri === 2) return setCellTextAt(row, 4, tanggalBerlaku);

    if (ri === 4) {
      let out = setCellTextAt(row, 2, record.penyedia?.nama_penyedia ?? "");
      out = setCellTextAt(out, 7, record.no_kontrak ?? "");
      out = mergeCells(out, 7, 8);
      return mergeCells(out, 2, 4);
    }
    if (ri === 5) {
      let out = setCellTextAt(row, 2, record.penyedia?.contact_person ?? "");
      out = setCellTextAt(out, 7, record.penyedia?.email ?? "");
      out = mergeCells(out, 7, 8);
      return mergeCells(out, 2, 4);
    }
    if (ri === 6) return fillSifatPekerjaanRow(row, record);
    if (ri === 7) return fillKriteriaPenilaianRow(row, record, penilaian, kolomDariSkor);
    if (ri === 8) return fillRekomendasiRow(row, tanggalEval, master, aktifKategori);
    if (ri === 9) {
      const tempat = record.tempat?.trim() || "Bandung";
      return mapCells(row, (ci, cell) =>
        ci === 0
          ? replaceInParagraphs(
              cell,
              "Bandung, …………………..",
              `${tempat}, ${tanggalTtdEval || "………………….."}`,
            )
          : cell,
      );
    }

    return row;
  });

  xml = xml.slice(0, table.start) + newTable + xml.slice(table.end);
  const tte = await attachTteImages(zip, record);
  xml = fillSignatureTable(xml, record, tte);
  zip.file("word/document.xml", xml);

  return zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}

export async function exportEvaluasiPenyediaDocx(
  record: Fr021Evaluasi,
  options: { filename?: string; master?: Fr021Master } = {},
): Promise<void> {
  const blob = await fillFr021Template(record, options.master);
  const safeName = (record.penyedia?.nama_penyedia ?? "").replace(/[^\w-]+/g, "_");
  const name = options.filename ?? `FR-021_Evaluasi_Penyedia_${record.id}${safeName ? "_" + safeName : ""}`;
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
