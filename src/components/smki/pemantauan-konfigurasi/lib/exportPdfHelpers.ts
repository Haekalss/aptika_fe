import type jsPDF from "jspdf";
import type { PemantauanDetailDto } from "@/services/smki/pemantauanKonfigurasiService.types";
import { formatTanggal } from "../constants";

export function drawPdfFooter(doc: jsPDF, pageNo: number, pageW: number, belum: boolean, siklus: number, status: string) {
  if (pageNo === 1) {
    doc.setFontSize(7);
    doc.setTextColor(60, 60, 60);
    doc.text("Klasifikasi: RAHASIA", pageW / 2, 322, { align: "center" });
  } else {
    doc.setFontSize(6.5);
    doc.setTextColor(90);
    doc.text("Klasifikasi: Internal", pageW / 2, 320, { align: "center" });
    doc.text(
      "Dokumen ini telah ditandatangani secara elektronik menggunakan sertifikat elektronik yang diterbitkan oleh BSrE BSSN",
      pageW / 2,
      325,
      { align: "center" },
    );
  }
  if (belum) {
    doc.setFontSize(9);
    doc.setTextColor(192, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.text("BELUM FINAL", pageW / 2, 314, { align: "center" });
    doc.setTextColor(90);
    doc.setFont("helvetica", "normal");
  }
  doc.setFontSize(6.5);
  doc.setTextColor(120);
  doc.text(
    `Dicetak dari APTIKA · Siklus #${siklus} · Status: ${status === "selesai" ? "Final" : "BELUM FINAL"}`,
    pageW / 2,
    328.5,
    { align: "center" },
  );
}

export function drawPdfHeaderContinuation(doc: jsPDF, pageW: number) {
  doc.setFontSize(6.5);
  doc.setTextColor(80);
  doc.text("PROSEDUR PENGENDALIAN AKSES TI   |   No: PR-14/SMKI   |   Rev: 2.0", pageW / 2, 8, {
    align: "center",
  });
}

function drawPlaceholderText(doc: jsPDF, text: string, x: number, y: number, fontSize: number) {
  doc.setFont("helvetica", "italic");
  doc.setFontSize(fontSize);
  doc.setTextColor(102, 102, 102);
  doc.text(text, x, y, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(0);
}

export function drawPdfSignatureBlock(
  doc: jsPDF,
  p: PemantauanDetailDto,
  startY: number,
  margin: number,
  pageW: number,
  ttdPelaksanaUrl: string | null,
  ttdMengetahuiUrl: string | null,
) {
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
    startY,
    { align: "right" },
  );

  const labelY = startY + 10;
  doc.text("Dibuat Oleh,", leftX + cellW / 2, labelY, { align: "center" });
  doc.text("Mengetahui,", rightX + cellW / 2, labelY, { align: "center" });

  const imgY = labelY + 4;
  const imgW = 56;
  const imgH = 56 * (348 / 861);

  if (ttdPelaksanaUrl) {
    doc.addImage(ttdPelaksanaUrl, "PNG", leftX + (cellW - imgW) / 2, imgY, imgW, imgH);
  } else {
    drawPlaceholderText(doc, "Belum ditandatangani", leftX + cellW / 2, imgY + imgH / 2, 8);
  }

  if (ttdMengetahuiUrl) {
    doc.addImage(ttdMengetahuiUrl, "PNG", rightX + (cellW - imgW) / 2, imgY, imgW, imgH);
  } else if (p.tanggalTtdAdmin) {
    drawPlaceholderText(doc, "(TTE tidak tersedia)", rightX + cellW / 2, imgY + imgH / 2, 7);
  } else {
    drawPlaceholderText(doc, "Belum ditandatangani", rightX + cellW / 2, imgY + imgH / 2, 8);
  }
}
