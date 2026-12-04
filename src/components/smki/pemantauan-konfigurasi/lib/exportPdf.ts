import type { CellInput } from "jspdf-autotable";
import type { PemantauanDetailDto } from "@/services/smki/pemantauanKonfigurasiService.types";
import { periodeLabel, formatTanggal, hasilLabel } from "../constants";
import {
  baseFilename, belumFinal, fetchBytes, fetchTteBytes, itemsRows, mengetahuiSigner, pelaksanaSigner, pngDimensions,
} from "./exportUtils";
import {
  drawPdfFooter,
  drawPdfHeaderContinuation,
  drawPdfSignatureBlock,
} from "./exportPdfHelpers";
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• PDF (F4, mirror template) â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
export async function unduhPdf(p: PemantauanDetailDto): Promise<void> {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const logo = await fetchBytes("/logo-fr047.png");
  const [ttdPelaksana, ttdMengetahui] = await Promise.all([
    p.tanggalTtdPelaksana ? fetchTteBytes(pelaksanaSigner(p)) : Promise.resolve(null),
    p.tanggalTtdAdmin ? fetchTteBytes(mengetahuiSigner(p)) : Promise.resolve(null),
  ]);

  const logoDataUrl = logo
    ? `data:image/png;base64,${btoa(String.fromCharCode(...logo))}`
    : null;
  const ttdPelaksanaUrl = ttdPelaksana
    ? `data:image/png;base64,${btoa(String.fromCharCode(...ttdPelaksana))}`
    : null;
  const ttdMengetahuiUrl = ttdMengetahui
    ? `data:image/png;base64,${btoa(String.fromCharCode(...ttdMengetahui))}`
    : null;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [210, 330], // F4 / Folio
    compress: true,
  });
  const belum = belumFinal(p);
  const pageW = 210;
  const margin = 14;

  const lastAutoTableY = () =>
    (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  const drawTable = (
    startY: number,
    head: CellInput[][],
    body: CellInput[][],
    opts: object = {},
  ) => {
    autoTable(doc, {
      startY,
      margin: { left: margin, right: margin },
      theme: "grid",
      styles: { lineWidth: 0.25, lineColor: [0, 0, 0], fontSize: 8, cellPadding: 2 },
      ...(opts as object),
      head: head.length ? head : undefined,
      body,
    });
  };

  // â”€â”€ KOP (logo | judul | kontrol dokumen) â”€â”€
  autoTable(doc, {
    startY: 12,
    margin: { left: margin, right: margin },
    theme: "grid",
    styles: { lineWidth: 0.25, lineColor: [0, 0, 0], cellPadding: 2, valign: "middle", halign: "center", font: "helvetica", minCellHeight: 24 },
    columnStyles: { 0: { cellWidth: 28 }, 1: { cellWidth: 112 }, 2: { cellWidth: 42 } },
    body: [
      [
        { content: "" },
        { content: "FORMULIR PEMANTAUAN\nKONFIGURASI", styles: { fontStyle: "bold", fontSize: 15 } },
        {
          content: `No. Dokumen : ${p.noFormulir || "-"}\nNo. Revisi  : ${p.noRevisi || "-"}\nTanggal Berlaku : ${formatTanggal(p.tanggalBerlaku)}`,
          styles: { halign: "left", fontSize: 6.8, valign: "middle" },
        },
      ],
    ],
    didDrawCell: (data) => {
      if (data.section === "body" && data.column.index === 0 && logo && logoDataUrl) {
        // Fit-contain: logo resmi Jabar (rasio tinggi) tidak boleh keluar dari sel KOP
        const dims = pngDimensions(logo);
        const aspect = dims ? dims.height / dims.width : 257 / 196;
        let w = 19; // mm
        let h = w * aspect;
        const maxH = data.cell.height - 1.5;
        if (h > maxH) {
          h = maxH;
          w = h / aspect;
        }
        doc.addImage(
          logoDataUrl,
          "PNG",
          data.cell.x + (data.cell.width - w) / 2,
          data.cell.y + (data.cell.height - h) / 2,
          w,
          h,
        );
      }
    },
  });

  // â”€â”€ Identifikasi (label : value, persis template) â”€â”€
  drawTable(
    lastAutoTableY() + 6,
    [],
    [
      [{ content: "Tanggal Pemantauan", styles: { fontStyle: "bold", halign: "center", cellWidth: 52 } }, { content: ": " + formatTanggal(p.tanggalPemantauan), colSpan: 3 }],
      [{ content: "Periode", styles: { fontStyle: "bold", halign: "center" } }, { content: `: ${p.periode} (${periodeLabel(p.periode)})`, colSpan: 3 }],
      [{ content: "Jenis Konfigurasi", styles: { fontStyle: "bold", halign: "center" } }, { content: ": " + (p.jenisKonfigurasiNama || "â€”"), colSpan: 3 }],
      [{ content: "Nama Objek", styles: { fontStyle: "bold", halign: "center" } }, { content: ": " + (p.objekList.map((o) => o.objekNama).join(", ") || "â€”"), colSpan: 3 }],
      [{ content: "Pelaksana", styles: { fontStyle: "bold", halign: "center" } }, { content: ": " + (pelaksanaSigner(p) ?? "-"), colSpan: 3 }],
    ] as CellInput[][],
    { styles: { fontSize: 9 } },
  );

  // â”€â”€ Daftar Konfigurasi (intro + tabel 5 kolom + Hasil Pemantauan) â”€â”€
  const rows = itemsRows(p).map(({ no, namaKonfigurasi, nilaiAktual, kesesuaianLabel, keterangan }) => [
    String(no),
    namaKonfigurasi,
    nilaiAktual,
    kesesuaianLabel,
    keterangan,
  ]);

  // Intro persis template (dua baris bullet, tanpa isian)
  doc.setFontSize(8);
  doc.setTextColor(0);
  doc.setFont("helvetica", "bold");
  doc.text("Daftar Konfigurasi ", margin, lastAutoTableY() + 7);
  doc.setFont("helvetica", "normal");
  doc.text(
    "* 1 Form tidak terbatas hanya untuk 1 perangkat, dapat disesuaikan menjadi beberapa sub-perangkat.",
    margin,
    lastAutoTableY() + 11.5,
  );
  doc.text(
    "* Kolom â€˜Kesesuaianâ€™ diisi dengan kesesuaian antara nilai konfigurasi eksisting dengan nilai konfigurasi yang sudah ditetapkan.",
    margin,
    lastAutoTableY() + 16,
  );

  drawTable(
    lastAutoTableY() + 19,
    [["No", "Nama Konfigurasi", "Nilai", "Kesesuaian", "Keterangan"]],
    [
      ...rows,
      ...(rows.length === 0
        ? [["", "", "", "", ""] as unknown as CellInput[]]
        : []),
    ],
    {
      headStyles: { fillColor: [240, 240, 240], fontStyle: "bold", textColor: [0, 0, 0] },
      columnStyles: { 0: { cellWidth: 12, halign: "center" }, 4: { cellWidth: 48 } },
    },
  );

  // Kursor y tunggal agar teks/tabel berikutnya tidak bertumpuk
  const cursorY = lastAutoTableY();

  // Hasil Pemantauan (di luar tabel, persis template)
  const hasilY = cursorY + 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(0);
  doc.text(
    `Hasil Pemantauan : ${hasilLabel(p.hasil)} (${p.jumlahSesuai} Sesuai, ${p.jumlahTidakSesuai} Tidak Sesuai).`,
    margin,
    hasilY,
  );

  // â”€â”€ Catatan Tindak lanjut (bold, tanpa banner â€” persis template) â”€â”€
  const catatanLabelY = hasilY + 7;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(0);
  doc.text("Catatan Tindak lanjut", margin, catatanLabelY);
  drawTable(
    catatanLabelY + 3,
    [],
    [[{ content: p.catatanTindakLanjut || "â€”" }]],
    { styles: { fontSize: 8, minCellHeight: 16 } },
  );

  // â”€â”€ TTD: "Bandung, tanggal" di sisi kanan, lalu Dibuat Oleh / Mengetahui â”€â”€
  const ttdStartY = lastAutoTableY() + 13;
  const leftX = margin;
  const rightX = pageW / 2;
  const cellW = pageW / 2 - margin;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(0);
  doc.text(
    p.tanggalTtdPelaksana
      ? `Bandung, ${formatTanggal(p.tanggalTtdPelaksana)}`
      : "Bandung, ............................",
    rightX + cellW,
    ttdStartY,
    { align: "right" },
  );

  // Spesimen TTE (tanpa nama di bawah, sesuai template & contoh dokumen FR-021)
  const labelY = ttdStartY + 10;
  doc.setFont("helvetica", "normal");
  doc.text("Dibuat Oleh,", leftX + cellW / 2, labelY, { align: "center" });
  doc.text("Mengetahui,", rightX + cellW / 2, labelY, { align: "center" });

  const imgY = labelY + 4;
  const imgW = 56;
  const imgH = 56 * (348 / 861); // rasio kotak spesimen (861x348)
  if (ttdPelaksanaUrl) {
    doc.addImage(ttdPelaksanaUrl, "PNG", leftX + (cellW - imgW) / 2, imgY, imgW, imgH);
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(102, 102, 102);
    doc.text(
      "Belum ditandatangani",
      leftX + cellW / 2,
      imgY + imgH / 2,
      { align: "center" },
    );
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(0);
  }
  if (ttdMengetahuiUrl) {
    doc.addImage(ttdMengetahuiUrl, "PNG", rightX + (cellW - imgW) / 2, imgY, imgW, imgH);
  } else if (p.tanggalTtdAdmin) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    doc.setTextColor(102, 102, 102);
    doc.text("(TTE tidak tersedia)", rightX + cellW / 2, imgY + imgH / 2, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(0);
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(102, 102, 102);
    doc.text(
      "Belum ditandatangani",
      rightX + cellW / 2,
      imgY + imgH / 2,
      { align: "center" },
    );
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(0);
  }

  // â”€â”€ Header halaman lanjutan & footer semua halaman â”€â”€
  const totalPages = (doc.internal as unknown as { getNumberOfPages(): number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    if (i > 1) drawPdfHeaderContinuation(doc, pageW);
    drawPdfFooter(doc, i, pageW, p.status !== "selesai", p.siklus, p.status);
  }

  doc.save(`${baseFilename(p)}.pdf`);
}
