import jsPDF from "jspdf";
import { ScreeningKaryawanItem } from "@/services/api";
import {
  drawPdfHeader,
  drawEmployeeInfo,
  drawChecklistTable,
  drawConclusionSection,
  drawNotesSection,
  drawSignatureBlock,
} from "./smkiScreeningKaryawanPdfHelpers";

const BULAN_INDO = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatTanggalIndo(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = d.getDate();
  const month = BULAN_INDO[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Menghasilkan Dokumen PDF Resmi Berita Acara Screening Karyawan Outsourcing
 * Format FR-012/KOM.03.05/SANDIKAMI
 * Didesain presisi, rapi, dan pas 1 halaman A4 tanpa terpotong (overflow-safe).
 */
export async function exportScreeningKaryawanToPdf(item: ScreeningKaryawanItem): Promise<void> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 15;
  const contentWidth = pageWidth - marginX * 2;
  let currentY = 12;

  currentY = await drawPdfHeader(doc, marginX, contentWidth, currentY);
  currentY = drawEmployeeInfo(doc, item, marginX, currentY, formatTanggalIndo);
  currentY = drawChecklistTable(doc, item, marginX, currentY);
  currentY = drawConclusionSection(doc, item, marginX, contentWidth, currentY);
  currentY = drawNotesSection(doc, item, marginX, contentWidth, currentY);
  drawSignatureBlock(doc, item, marginX, contentWidth, currentY, formatTanggalIndo);

  const cleanName = (item.nama_karyawan || "Karyawan").replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `Berita_Acara_Screening_${cleanName}_${item.tahun || 2026}.pdf`;
  doc.save(filename);
}
