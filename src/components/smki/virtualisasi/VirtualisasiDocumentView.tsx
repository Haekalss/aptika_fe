"use client";

import Image from "next/image";
import { ArrowLeft, FileDown, Pencil, Printer } from "lucide-react";
import {
  SavedVirtualizationForm,
  createRow,
  getRowsWithUniqueAssetCodes,
  getSequentialAssetCode,
  primary,
  secondary,
} from "@/components/smki/virtualisasi/virtualisasiTypes";

interface VirtualisasiDocumentViewProps {
  activeDocument: SavedVirtualizationForm;
  onBack: () => void;
  onEdit: (form: SavedVirtualizationForm) => void;
  onPrint: () => void;
}

export function VirtualisasiDocumentView({
  activeDocument,
  onBack,
  onEdit,
  onPrint,
}: VirtualisasiDocumentViewProps) {
  const filledRows = getRowsWithUniqueAssetCodes(activeDocument.rows, activeDocument.kodeAset);
  const documentRows = [
    ...filledRows,
    ...Array.from({ length: Math.max(0, 10 - filledRows.length) }, (_, index) => createRow(-(index + 1))),
  ];

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button type="button" onClick={onBack} className={secondary}>
          <ArrowLeft size={15} /> Kembali ke Daftar Aset
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={() => onEdit(activeDocument)} className={secondary}>
            <Pencil size={14} /> Edit
          </button>
          <button type="button" onClick={onPrint} className={primary}>
            <Printer size={14} /> Cetak / Simpan PDF
          </button>
        </div>
      </div>
      <div className="virtualization-print mx-auto max-w-[1120px] border border-slate-300 bg-white p-6 text-slate-900 shadow-sm">
        <table className="document-header w-[73%] border-collapse text-sm">
          <tbody>
            <tr>
              <td className="w-[13%] border border-slate-800 p-2 text-center">
                <Image src="/logo-diskominfo-jabar.png" alt="Logo Diskominfo Provinsi Jawa Barat" width={90} height={90} className="mx-auto h-[82px] w-[82px] object-contain" />
              </td>
              <td className="border border-slate-800 px-3 py-4 text-center">
                <h2 className="text-xl font-extrabold leading-tight">FORMULIR DAFTAR ASET VIRTUALISASI</h2>
              </td>
              <td className="w-[34%] border border-slate-800 p-0">
                <table className="w-full border-collapse">
                  <tbody>
                    {([
                      ["No. Dokumen", activeDocument.noDokumen],
                      ["No. Revisi", activeDocument.noRevisi],
                      ["Tanggal. Berlaku", activeDocument.tanggalBerlaku],
                    ] as const).map(([label, value]) => (
                      <tr key={label}>
                        <td className="w-[37%] border-b border-slate-800 px-2 py-2">{label}</td>
                        <td className="w-5 border-b border-slate-800 px-1 py-2 text-center">:</td>
                        <td className="border-b border-slate-800 px-2 py-2">{value || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
        <div className="document-body pt-6">
          <section className="asset-information mb-8 space-y-3">
            <h3 className="text-sm font-bold underline">Informasi Aset TI (Server Fisik)</h3>
            <p>Kode Aset: {activeDocument.kodeAset}</p>
            <p>Nama Aset: {activeDocument.namaAset}</p>
            <p>Lokasi Aset: {activeDocument.lokasiAset}</p>
          </section>
          <table className="asset-table ml-[14%] w-[83%] border-collapse text-center text-xs">
            <colgroup>
              <col style={{ width: "3%" }} /><col style={{ width: "10.5%" }} /><col style={{ width: "12%" }} />
              <col style={{ width: "18%" }} /><col style={{ width: "12.5%" }} /><col style={{ width: "12%" }} />
              <col style={{ width: "16%" }} /><col style={{ width: "9%" }} /><col style={{ width: "7%" }} />
            </colgroup>
            <thead>
              <tr className="font-bold">
                <th>No</th><th>Kode Aset</th><th>Nama Instance</th><th>Deskripsi</th><th>Tipe Virtualisasi</th>
                <th>Alamat<br />IP/Hostname</th><th>Spesifikasi</th><th>Pemilik</th><th>Klasifikasi</th>
              </tr>
            </thead>
            <tbody>
              {documentRows.map((row, index) => (
                <tr key={row.id}>
                  <td>{index + 1}</td>
                  <td>{row.kodeAset || (filledRows.length > index ? getSequentialAssetCode(activeDocument.kodeAset, index) : "") || "\u00a0"}</td>
                  <td>{row.namaInstance || "\u00a0"}</td>
                  <td>{row.deskripsi || "\u00a0"}</td>
                  <td>{row.tipeVirtualisasi || "\u00a0"}</td>
                  <td>{[row.alamat, row.hostname].filter(Boolean).join(" / ") || "\u00a0"}</td>
                  <td>{row.spesifikasi || "\u00a0"}</td>
                  <td>{row.pemilik || "\u00a0"}</td>
                  <td>{row.klasifikasi || "\u00a0"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="document-notes mt-4 space-y-1 text-xs">
            <p>Nb. Kode Aset Virtualisasi, dapat diisi dengan format : xxx/VIRT/Nama Unit Kerja</p>
            <p className="pl-7">- Klasifikasi diisi Rahasia/Internal/Publik</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ExportConfirmationModalProps {
  open: boolean;
  exporting: boolean;
  count: number;
  onClose: () => void;
  onConfirm: () => void;
}

export function VirtualisasiExportModal({
  open,
  exporting,
  count,
  onClose,
  onConfirm,
}: ExportConfirmationModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !exporting) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-confirmation-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="export-confirmation-title" className="text-base font-bold text-slate-800 dark:text-white">
            Ekspor Formulir FR-035
          </h2>
          <button
            type="button"
            aria-label="Tutup dialog ekspor"
            disabled={exporting}
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800"
          >
            ×
          </button>
        </div>
        <div className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <p>
            {count > 0
              ? `Ekspor ${count} formulir yang sesuai dengan pencarian dan filter status ke dokumen Word.`
              : "Tidak ada formulir yang cocok dengan pencarian dan filter status. Sesuaikan filter untuk melanjutkan ekspor."}
          </p>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={exporting} className={secondary}>
            Batal
          </button>
          <button type="button" onClick={onConfirm} disabled={exporting || count === 0} className={primary}>
            <FileDown size={15} />
            {exporting ? "Menyiapkan DOCX..." : "Unduh DOCX"}
          </button>
        </div>
      </section>
    </div>
  );
}
