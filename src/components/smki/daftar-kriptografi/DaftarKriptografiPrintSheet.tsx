"use client";

import { SmkiDaftarKriptografi } from "@/services/api";
import { formatTanggalCetak } from "./daftarKriptografiUtils";

export default function DaftarKriptografiPrintSheet({ doc }: { doc: SmkiDaftarKriptografi }) {
  return (
    <div
      className="w-full bg-white text-black p-6 sm:p-8"
      style={{ backgroundColor: "#ffffff", color: "#000000", fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <h2 className="text-center font-bold text-sm uppercase tracking-wide mb-3">
        DAFTAR KRIPTOGRAFI
      </h2>

      <table className="w-full border border-black text-[10px] border-collapse mb-4">
        <tbody>
          <tr className="border-b border-black">
            <td className="p-1.5 font-semibold border-r border-black">Tanggal Berlaku Efektif</td>
            <td className="p-1.5 border-r border-black">{formatTanggalCetak(doc.tanggal_berlaku_efektif)}</td>
            <td className="p-1.5 font-semibold border-r border-black">No. Dokumen</td>
            <td className="p-1.5 font-mono border-r border-black">{doc.no_dokumen}</td>
            <td className="p-1.5 font-semibold border-r border-black">Disusun oleh</td>
            <td className="p-1.5">{doc.disusun_oleh || "Tim SMKI"}</td>
          </tr>
          <tr className="border-b border-black">
            <td className="p-1.5 font-semibold border-r border-black">Terakhir Update</td>
            <td className="p-1.5 border-r border-black">{formatTanggalCetak(doc.terakhir_update)}</td>
            <td className="p-1.5 font-semibold border-r border-black">Kategori Dokumen</td>
            <td className="p-1.5 border-r border-black">{doc.kategori_dokumen || "Internal"}</td>
            <td className="p-1.5 font-semibold border-r border-black">Diperiksa oleh</td>
            <td className="p-1.5">{doc.diperiksa_oleh || "Sekretaris SMKI"}</td>
          </tr>
          <tr>
            <td className="p-1.5 font-semibold border-r border-black">Versi</td>
            <td colSpan={5} className="p-1.5 font-mono">{doc.versi || "1.0"}</td>
          </tr>
        </tbody>
      </table>

      <table className="w-full border border-black text-[10px] border-collapse">
        <thead>
          <tr className="bg-slate-100 border-b border-black font-bold">
            <th className="p-1.5 border-r border-black text-center w-10">No</th>
            <th className="p-1.5 border-r border-black text-left">Enkripsi</th>
            <th className="p-1.5 border-r border-black text-left">Tempat Diterapkan</th>
            <th className="p-1.5 border-r border-black text-left">Algoritma Enkripsi</th>
            <th className="p-1.5 border-r border-black text-left">Key Management</th>
            <th className="p-1.5 border-r border-black text-left">Pemegang Kunci Enkripsi</th>
            <th className="p-1.5 text-left">Penerbit</th>
          </tr>
        </thead>
        <tbody>
          {(doc.items || []).map((item, idx) => (
            <tr key={item.id ?? idx} className="border-b border-black">
              <td className="p-1.5 border-r border-black text-center">{idx + 1}</td>
              <td className="p-1.5 border-r border-black font-mono">{item.enkripsi}</td>
              <td className="p-1.5 border-r border-black">{item.tempat_diterapkan}</td>
              <td className="p-1.5 border-r border-black">{item.algoritma_enkripsi || "-"}</td>
              <td className="p-1.5 border-r border-black">{item.key_management || "-"}</td>
              <td className="p-1.5 border-r border-black">{item.pemegang_kunci || "-"}</td>
              <td className="p-1.5">{item.penerbit || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
