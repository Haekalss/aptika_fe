import type * as React from "react";
import { FileText, Layers, LayoutGrid } from "lucide-react";

export type MatrixTabType = "MAIN" | "SURAT" | "IKI";

export const MATRIX_TAB_COLUMNS: Record<
  MatrixTabType,
  { code: string; label: string }[]
> = {
  MAIN: [
    { code: "ADMINISTRASI_SURAT", label: "Administrasi Surat" },
    { code: "IKI_REPORT", label: "IKI Report" },
    { code: "MANAJEMEN_TUGAS", label: "Manajemen Tugas Digital" },
    { code: "MAGANG", label: "Magang" },
    { code: "SMKI", label: "SMKI" },
  ],
  SURAT: [
    { code: "SURAT_NOTA_DINAS", label: "Nota Dinas" },
    { code: "SURAT_SPD", label: "Surat Perjalanan Dinas" },
    { code: "SURAT_HASIL_PENTEST", label: "Laporan Hasil Pentest" },
    { code: "SURAT_KERENTANAN", label: "Laporan Kerentanan" },
    { code: "SURAT_PERMOHONAN_TI", label: "Form Perubahan IT (RFC)" },
  ],
  IKI: [
    { code: "IKI_INTEGRASI", label: "Integrasi Interoperabilitas" },
    { code: "IKI_PENGELOLAAN", label: "Pengelolaan Aplikasi" },
    { code: "IKI_REKAYASA", label: "Rekayasa Aplikasi" },
    { code: "IKI_SIDEBAR", label: "Sidebar Jabar" },
    { code: "IKI_SMARTJABAR", label: "Smart Jabar" },
    { code: "IKI_SADAJABAR", label: "Sada Jabar" },
  ],
};

export const MATRIX_TABS: {
  key: MatrixTabType;
  label: string;
  Icon: React.ElementType;
}[] = [
  { key: "MAIN", label: "Modul Utama (5 Layanan)", Icon: LayoutGrid },
  { key: "SURAT", label: "Jenis Surat (Administrasi)", Icon: FileText },
  { key: "IKI", label: "Sub-Modul IKI Report", Icon: Layers },
];

export function extractMatrixError(err: unknown, fallback: string): string {
  if (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    typeof (err as { response?: { data?: { message?: unknown } } }).response
      ?.data?.message === "string"
  ) {
    return (err as { response: { data: { message: string } } }).response.data
      .message;
  }
  return fallback;
}
