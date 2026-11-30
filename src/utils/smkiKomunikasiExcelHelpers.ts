import ExcelJS from "exceljs";
import { HeaderInfoFR010 } from "@/services/smki/komunikasiService";

export const MIN_ROWS_PER_SECTION = 5;

export const TEMPLATE_COL_WIDTHS = [
  5.44, 24.55, 13.44, 21.66, 20.66, 25.66, 1.89, 28.89,
];

export const GREY_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFD0CECE" },
};

export const THIN_BORDER: Partial<ExcelJS.Borders> = {
  left: { style: "thin", color: { argb: "FF000000" } },
  right: { style: "thin", color: { argb: "FF000000" } },
  top: { style: "thin", color: { argb: "FF000000" } },
  bottom: { style: "thin", color: { argb: "FF000000" } },
};

export const ARIAL_10: Partial<ExcelJS.Font> = { name: "Arial", size: 10 };
export const ARIAL_11: Partial<ExcelJS.Font> = { name: "Arial", size: 11 };
export const ARIAL_11_BOLD: Partial<ExcelJS.Font> = {
  name: "Arial",
  size: 11,
  bold: true,
};

export function formatTanggalIndo(value?: string | null): string {
  if (!value) return "__________________";
  const d = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export type SignerOverrides = {
  city?: string;
  signDate?: string;
  disusunNama?: string;
  disusunNip?: string;
  mengetahuiNama?: string;
  mengetahuiNip?: string;
};

export function resolveSigners(header: HeaderInfoFR010, opts: SignerOverrides) {
  return {
    city: (opts.city ?? header.kota ?? "Bandung") || "Bandung",
    signDate:
      opts.signDate ??
      (header.tanggal_ttd
        ? formatTanggalIndo(header.tanggal_ttd)
        : "__________________"),
    disusunNama: opts.disusunNama ?? header.disusun_nama ?? "",
    disusunNip: opts.disusunNip ?? header.disusun_nip ?? "",
    mengetahuiNama: opts.mengetahuiNama ?? header.mengetahui_nama ?? "",
    mengetahuiNip: opts.mengetahuiNip ?? header.mengetahui_nip ?? "",
  };
}

export async function measureImage(
  dataUrl: string
): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
    img.onerror = () => resolve({ w: 1, h: 1 });
    img.src = dataUrl;
  });
}

export function padRows<T>(items: T[], min: number): (T | null)[] {
  const out: (T | null)[] = [...items];
  while (out.length < min) out.push(null);
  return out;
}

export async function loadLogoDataUrl(): Promise<string | null> {
  const candidates = ["/logo-jabar.png", "/logo-diskominfo-jabar.png"];
  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const blob = await res.blob();
      const dataUrl = await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
      if (dataUrl) return dataUrl;
    } catch {
      // try next candidate
    }
  }
  return null;
}

export function styleKopCell(cell: ExcelJS.Cell) {
  cell.font = ARIAL_10;
  cell.alignment = { horizontal: "left", vertical: "middle" };
  cell.border = THIN_BORDER as ExcelJS.Borders;
}

export function addTteImage(
  wb: ExcelJS.Workbook,
  ws: ExcelJS.Worksheet,
  dataUrl: string | null,
  col: number,
  rowIdx: number
): boolean {
  if (!dataUrl) return false;
  try {
    const base64 = dataUrl.split(",")[1] ?? "";
    if (!base64) return false;
    const ext = dataUrl.includes("image/jpeg") ? "jpeg" : "png";
    const imageId = wb.addImage({ base64, extension: ext as "png" });
    ws.addImage(imageId, {
      tl: { col: col - 1 + 0.15, row: rowIdx - 1 + 0.1 },
      ext: { width: 200, height: 85 },
    });
    return true;
  } catch {
    return false;
  }
}

export async function downloadWorkbook(
  wb: ExcelJS.Workbook,
  filename: string
): Promise<void> {
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
