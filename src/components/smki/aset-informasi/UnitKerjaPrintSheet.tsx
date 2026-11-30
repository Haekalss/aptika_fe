import React from "react";
import { UnitKerjaDetailItem } from "@/services/smki/asetInformasiService";

interface UnitKerjaPrintSheetProps {
  bidangNama?: string;
  items: UnitKerjaDetailItem[];
}

export default function UnitKerjaPrintSheet({
  bidangNama,
  items,
}: UnitKerjaPrintSheetProps) {
  return (
    <div className="print-page">
      <div className="mb-6 text-center">
        <h1 className="text-base font-bold uppercase tracking-wider text-black">
          DAFTAR ASET INFORMASI
        </h1>
        <p className="text-sm font-bold uppercase text-black mt-1">
          BIDANG: {bidangNama || "APTIKA"}
        </p>
      </div>

      <table className="w-full border-collapse border border-black text-[8pt] text-left">
        <thead>
          <tr className="bg-slate-100 print:bg-slate-100 border-b border-black text-center font-bold">
            <th className="border border-black p-1.5 w-7">No</th>
            <th className="border border-black p-1.5 w-20">Kode</th>
            <th className="border border-black p-1.5">Nama Aset Informasi</th>
            <th className="border border-black p-1.5 w-16">Klasifikasi</th>
            <th className="border border-black p-1.5 w-16">Tahun Pembuatan</th>
            <th className="border border-black p-1.5 w-16">Tahun Update Terakhir</th>
            <th className="border border-black p-1.5">Deskripsi</th>
            <th className="border border-black p-1.5 w-16">Format Penyimpanan</th>
            <th className="border border-black p-1.5 w-16">Masa Simpan</th>
            <th className="border border-black p-1.5">Lokasi Penyimpanan</th>
            <th className="border border-black p-1.5">Pemilik Asset Informasi</th>
            <th className="border border-black p-1.5 w-16">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td className="border border-black p-2 text-center">1</td>
              <td className="border border-black p-2 text-center">-</td>
              <td colSpan={10} className="border border-black p-2 text-center font-semibold italic text-slate-500">
                NIHIL (Belum ada data aset informasi dokumen terdaftar)
              </td>
            </tr>
          ) : (
            items.map((item, idx) => (
              <tr key={idx} className="border-b border-black">
                <td className="border border-black p-1.5 text-center">{idx + 1}</td>
                <td className="border border-black p-1.5 font-mono text-center">{item.kode_aset || "-"}</td>
                <td className="border border-black p-1.5 font-semibold">{item.nama_aset}</td>
                <td className="border border-black p-1.5 text-center">{item.klasifikasi}</td>
                <td className="border border-black p-1.5 text-center">{item.tahun_pembuatan || "-"}</td>
                <td className="border border-black p-1.5 text-center">{item.tahun_update || "-"}</td>
                <td className="border border-black p-1.5">{item.deskripsi || "-"}</td>
                <td className="border border-black p-1.5 text-center">{item.format_penyimpanan}</td>
                <td className="border border-black p-1.5 text-center">{item.masa_simpan || "-"}</td>
                <td className="border border-black p-1.5">{item.lokasi_penyimpanan || "-"}</td>
                <td className="border border-black p-1.5">{item.pemilik_aset || "-"}</td>
                <td className="border border-black p-1.5 text-center">{item.keterangan || "-"}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
