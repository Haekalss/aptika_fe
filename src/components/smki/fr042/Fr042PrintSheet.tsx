"use client";

import { Fragment } from "react";
import { SmkiFr042Rekomendasi } from "@/services/api";
import { formatTanggalCetak } from "./fr042Utils";

export default function Fr042PrintSheet({ doc }: { doc: SmkiFr042Rekomendasi }) {
  const items = doc.items || [];
  return (
    <div className="w-full bg-white text-black p-6 sm:p-8" style={{ backgroundColor: "#ffffff", color: "#000000", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <table className="w-full mb-3 text-center" style={{ borderCollapse: "collapse", border: "1px solid #000000" }}>
        <tbody>
          <tr>
            <td rowSpan={3} className="w-[18%] p-2" style={{ border: "1px solid #000000" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-jabar.png" alt="Logo Pemprov Jawa Barat" className="w-14 h-auto mx-auto" />
            </td>
            <td rowSpan={3} className="w-[42%] p-2.5" style={{ border: "1px solid #000000" }}>
              <h2 className="text-xs font-bold uppercase">FORMULIR REKOMENDASI MINIMUM<br />KEAMANAN APLIKASI (FR-042)</h2>
            </td>
            <td className="w-[16%] px-2 py-1 text-[10px] text-left" style={{ border: "1px solid #000000" }}>No. Dokumen</td>
            <td className="w-[4%] px-1 py-1 text-[10px]" style={{ border: "1px solid #000000" }}>:</td>
            <td className="w-[20%] px-2 py-1 text-[10px] font-mono text-left" style={{ border: "1px solid #000000" }}>{doc.no_dokumen}</td>
          </tr>
          <tr>
            <td className="px-2 py-1 text-[10px] text-left" style={{ border: "1px solid #000000" }}>No. Revisi</td>
            <td className="px-1 py-1 text-[10px]" style={{ border: "1px solid #000000" }}>:</td>
            <td className="px-2 py-1 text-[10px] text-left" style={{ border: "1px solid #000000" }}>{doc.no_revisi || "0.0"}</td>
          </tr>
          <tr>
            <td className="px-2 py-1 text-[10px] text-left" style={{ border: "1px solid #000000" }}>Tanggal Terbit</td>
            <td className="px-1 py-1 text-[10px]" style={{ border: "1px solid #000000" }}>:</td>
            <td className="px-2 py-1 text-[10px] text-left" style={{ border: "1px solid #000000" }}>{formatTanggalCetak(doc.tanggal_terbit || doc.tanggal_penilaian)}</td>
          </tr>
        </tbody>
      </table>

      <table className="w-full border border-black mb-3 text-[10.5px] border-collapse">
        <tbody>
          {[
            ["Nama Instansi", doc.nama_instansi || "Dinas Komunikasi dan Informatika Provinsi Jawa Barat"],
            ["Nama Aplikasi", doc.nama_aplikasi || "-"],
            ["PIC", doc.pic || "-"],
            ["Jabatan", doc.jabatan || "-"],
            ["Tanggal Penilaian", formatTanggalCetak(doc.tanggal_penilaian)],
          ].map(([k, v]) => (
            <tr key={k} className="border-b border-black">
              <td className="w-36 p-1.5 font-semibold border-r border-black">{k}</td>
              <td className="w-4 p-1.5 text-center border-r border-black">:</td>
              <td className="p-1.5">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="w-full border border-black text-[9.5px] border-collapse">
        <thead>
          <tr className="bg-slate-100 border-b border-black font-bold">
            <th className="p-1.5 w-8 border-r border-black text-center">No.</th>
            <th colSpan={2} className="p-1.5 border-r border-black text-left">Rekomendasi Minimum Keamanan</th>
            <th className="p-1.5 w-40 border-r border-black text-center">Checklist Penerapan</th>
            <th className="p-1.5 w-36 text-left">Evidence</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, idx) => {
            const prev = idx > 0 ? items[idx - 1] : null;
            const isNewCat = !prev || prev.kode_kategori !== it.kode_kategori;
            const st = it.checklist_penerapan;
            return (
              <Fragment key={it.id ?? idx}>
                {isNewCat && (
                  <tr className="bg-slate-50 border-b border-black font-bold">
                    <td className="p-1.5 border-r border-black text-center">{it.kode_kategori}</td>
                    <td colSpan={4} className="p-1.5">{it.nama_kategori}</td>
                  </tr>
                )}
                <tr className="border-b border-black">
                  <td className="p-1.5 border-r border-black" />
                  <td className="p-1.5 w-8 border-r border-black text-center">{it.no_item}</td>
                  <td className="p-1.5 border-r border-black">{it.rekomendasi}</td>
                  <td className="p-1.5 border-r border-black whitespace-nowrap">
                    {st === "Done" ? "☒" : "☐"} Done &nbsp; {st === "Not Done" ? "☒" : "☐"} Not Done &nbsp; {st === "N/A" ? "☒" : "☐"} N/A
                  </td>
                  <td className="p-1.5">{it.evidence || ""}</td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
