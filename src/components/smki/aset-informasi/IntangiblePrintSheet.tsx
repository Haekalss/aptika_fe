import React from "react";
import { IntangibleDetailItem } from "@/services/smki/asetInformasiService";

interface IntangiblePrintSheetProps {
  noFormulir?: string;
  revisi?: string;
  tanggalFormatted: string;
  items: IntangibleDetailItem[];
}

export default function IntangiblePrintSheet({
  noFormulir,
  revisi,
  tanggalFormatted,
  items,
}: IntangiblePrintSheetProps) {
  return (
    <div className="print-page pt-4 print:pt-0">
      <div className="mb-4 relative flex items-center justify-between">
        <div className="text-[9pt] leading-relaxed">
          <div className="flex items-center gap-2">
            <span className="w-24 font-semibold">No Formulir</span>
            <span>: {noFormulir || "FR-028"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-24 font-semibold">Rev</span>
            <span>: {revisi || "0"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-24 font-semibold">Tanggal</span>
            <span>: {tanggalFormatted || "-"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-24 font-semibold">Klasifikasi</span>
            <span>: Intangible</span>
          </div>
          <div className="mt-1 font-bold text-black">
            Dokumen Terbatas
          </div>
        </div>

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <h1 className="text-base font-bold uppercase tracking-wider text-black">
            DAFTAR ASET
          </h1>
        </div>
      </div>

      <table className="w-full border-collapse border border-black text-[8pt] text-left">
        <thead>
          <tr className="bg-slate-100 print:bg-slate-100 border-b border-black text-center font-bold">
            <th className="border border-black p-1.5 w-10">No</th>
            <th className="border border-black p-1.5">Layanan</th>
            <th className="border border-black p-1.5">Nama Aset</th>
            <th className="border border-black p-1.5">Sub Klasifikasi</th>
            <th className="border border-black p-1.5">Pemilik Aset</th>
            <th className="border border-black p-1.5 w-24">Kerahasiaan</th>
            <th className="border border-black p-1.5 w-24">Integritas</th>
            <th className="border border-black p-1.5 w-24">Ketersediaan</th>
            <th className="border border-black p-1.5 w-16">Nilai</th>
            <th className="border border-black p-1.5 w-28">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td className="border border-black p-2 text-center">1</td>
              <td colSpan={9} className="border border-black p-2 text-center font-semibold italic text-slate-500">
                NIHIL (Belum ada data aset intangible terdaftar)
              </td>
            </tr>
          ) : (
            items.map((item, idx) => (
              <tr key={idx} className="border-b border-black">
                <td className="border border-black p-1.5 text-center">{idx + 1}</td>
                <td className="border border-black p-1.5">{item.layanan || "-"}</td>
                <td className="border border-black p-1.5 font-semibold">{item.nama_aset}</td>
                <td className="border border-black p-1.5">{item.sub_klasifikasi || "-"}</td>
                <td className="border border-black p-1.5">{item.pemilik_aset || "-"}</td>
                <td className="border border-black p-1.5 text-center font-bold">{item.kerahasiaan}</td>
                <td className="border border-black p-1.5 text-center font-bold">{item.integritas}</td>
                <td className="border border-black p-1.5 text-center font-bold">{item.ketersediaan}</td>
                <td className="border border-black p-1.5 text-center font-bold">{item.nilai}</td>
                <td className="border border-black p-1.5 text-center font-semibold">{item.keterangan}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
