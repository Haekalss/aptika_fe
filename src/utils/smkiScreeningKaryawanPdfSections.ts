import jsPDF from "jspdf";
import { ScreeningKaryawanItem } from "@/services/api";

export function drawCheckmark(
  doc: jsPDF,
  cx: number,
  cy: number,
  size = 2.2,
  color: [number, number, number] = [16, 149, 74]
): void {
  doc.saveGraphicsState();
  doc.setDrawColor(color[0], color[1], color[2]);
  doc.setLineWidth(0.45);
  doc.line(cx - size, cy, cx - size * 0.3, cy + size * 0.7);
  doc.line(cx - size * 0.3, cy + size * 0.7, cx + size * 0.9, cy - size * 0.8);
  doc.restoreGraphicsState();
}

export function drawDash(doc: jsPDF, cx: number, cy: number, length = 2.2): void {
  doc.saveGraphicsState();
  doc.setDrawColor(140, 140, 140);
  doc.setLineWidth(0.35);
  doc.line(cx - length, cy, cx + length, cy);
  doc.restoreGraphicsState();
}

export function drawConclusionSection(
  doc: jsPDF,
  item: ScreeningKaryawanItem,
  marginX: number,
  contentWidth: number,
  startY: number
): number {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("KESIMPULAN AKHIR", marginX, startY);
  const boxY = startY + 2.2;
  const conclusionBoxHeight = 14;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.25);
  doc.rect(marginX, boxY, contentWidth, conclusionBoxHeight);

  const isPerlu = item.kesimpulan === "Perlu melengkapi administrasi";
  const isLengkap = item.kesimpulan === "Administrasi Lengkap";

  const box1X = marginX + 5;
  const box1Y = boxY + 2.5;
  doc.rect(box1X, box1Y, 3.5, 3.5);
  if (isPerlu) drawCheckmark(doc, box1X + 1.75, box1Y + 1.75, 1.8, [16, 149, 74]);
  doc.setFont("helvetica", isPerlu ? "bold" : "normal");
  doc.setFontSize(8.5);
  doc.text("Perlu melengkapi administrasi", marginX + 11, boxY + 5.2);

  const box2X = marginX + 5;
  const box2Y = boxY + 7.8;
  doc.rect(box2X, box2Y, 3.5, 3.5);
  if (isLengkap) drawCheckmark(doc, box2X + 1.75, box2Y + 1.75, 1.8, [16, 149, 74]);
  doc.setFont("helvetica", isLengkap ? "bold" : "normal");
  doc.text("Administrasi Lengkap", marginX + 11, boxY + 10.5);

  return boxY + conclusionBoxHeight + 4.5;
}

export function drawNotesSection(
  doc: jsPDF,
  item: ScreeningKaryawanItem,
  marginX: number,
  contentWidth: number,
  startY: number
): number {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("CATATAN TAMBAHAN", marginX, startY);
  const boxY = startY + 2.2;
  const notesHeight = 13;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.25);
  doc.rect(marginX, boxY, contentWidth, notesHeight);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const noteText =
    item.catatan?.trim() ||
    "Karyawan memenuhi semua kriteria dokumen yang dipersyaratkan. Referensi telah diverifikasi secara internal.";
  doc.text(noteText, marginX + 3.5, boxY + 4.8, { maxWidth: contentWidth - 7 });

  return boxY + notesHeight + 6;
}

export function drawSignatureBlock(
  doc: jsPDF,
  item: ScreeningKaryawanItem,
  marginX: number,
  contentWidth: number,
  startY: number,
  formatTanggalIndo: (dateStr?: string | null) => string
): void {
  const sigW = 65;
  const sigX = marginX + contentWidth - sigW;
  const sigCenterX = sigX + sigW / 2;
  const tglScreeningFormatted = formatTanggalIndo(item.tanggal_screening);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(`Bandung, ${tglScreeningFormatted}`, sigCenterX, startY, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.text("Petugas Verifikator Screening", sigCenterX, startY + 4.5, { align: "center" });

  const lineY = startY + 4.5 + 16;
  doc.setFont("helvetica", "bold");
  doc.text("( .................................................. )", sigCenterX, lineY, {
    align: "center",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.text("Pemerintah Provinsi Jawa Barat", sigCenterX, lineY + 4, { align: "center" });
}
