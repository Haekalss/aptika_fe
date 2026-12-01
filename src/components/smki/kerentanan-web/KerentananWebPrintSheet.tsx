"use client";

import { KerentananWebChecklistItem, SmkiKerentananWeb } from "@/services/api";
import { formatTanggalCetak } from "./kerentananWebUtils";

interface RowMeta {
  catSpan: number;
  subSpan: number;
}

function computeRowSpans(items: KerentananWebChecklistItem[]): RowMeta[] {
  const metas: RowMeta[] = items.map(() => ({ catSpan: 0, subSpan: 0 }));

  let i = 0;
  while (i < items.length) {
    let j = i + 1;
    while (j < items.length && items[j].no_kategori === items[i].no_kategori) j++;
    metas[i].catSpan = j - i;
    i = j;
  }

  let k = 0;
  while (k < items.length) {
    if (!items[k].sub_kategori) {
      k++;
      continue;
    }
    let m = k + 1;
    while (
      m < items.length &&
      items[m].no_kategori === items[k].no_kategori &&
      items[m].sub_kategori === items[k].sub_kategori
    ) {
      m++;
    }
    metas[k].subSpan = m - k;
    k = m;
  }

  return metas;
}

export default function KerentananWebPrintSheet({ doc }: { doc: SmkiKerentananWeb }) {
  const items = doc.items || [];
  const spans = computeRowSpans(items);

  return (
    <div
      className="w-full bg-white text-black leading-normal p-6 sm:p-8"
      style={{ backgroundColor: "#ffffff", color: "#000000", fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <table className="w-full mb-3 text-center" style={{ borderCollapse: "collapse", border: "1px solid #000000" }}>
        <tbody>
          <tr>
            <td rowSpan={3} className="w-[18%] p-2 align-middle" style={{ border: "1px solid #000000" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-jabar.png" alt="Logo Pemprov Jawa Barat" className="w-14 h-auto object-contain mx-auto" />
            </td>
            <td rowSpan={3} className="w-[42%] p-2.5 align-middle" style={{ border: "1px solid #000000" }}>
              <h2 className="text-xs font-bold uppercase leading-tight">
                FORMULIR CHECKLIST KERENTANAN<br />APLIKASI WEB
              </h2>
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
            <td className="px-2 py-1 text-[10px] text-left" style={{ border: "1px solid #000000" }}>
              {formatTanggalCetak(doc.tanggal_terbit || doc.tanggal_penilaian)}
            </td>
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
          ].map(([label, val]) => (
            <tr key={label} className="border-b border-black">
              <td className="w-36 p-1.5 font-semibold border-r border-black">{label}</td>
              <td className="w-4 p-1.5 text-center border-r border-black">:</td>
              <td className="p-1.5">{val}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="w-full border border-black text-[9.5px] border-collapse mb-4">
        <thead>
          <tr className="bg-slate-100 border-b border-black font-bold">
            <th className="p-1.5 w-8 border-r border-black text-center">No.</th>
            <th colSpan={2} className="p-1.5 w-52 border-r border-black text-left">Jenis Kerentanan</th>
            <th className="p-1.5 w-40 border-r border-black text-center">Checkbox</th>
            <th className="p-1.5 text-left">Aktivitas</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => {
            const { catSpan, subSpan } = spans[idx];
            const st = item.status_checkbox;
            return (
              <tr key={item.id ?? idx} className="border-b border-black">
                {catSpan > 0 && (
                  <td rowSpan={catSpan} className="p-1.5 border-r border-black text-center font-bold align-top">
                    {item.no_kategori}.
                  </td>
                )}
                {catSpan > 0 && !item.sub_kategori && (
                  <td rowSpan={catSpan} colSpan={2} className="p-1.5 border-r border-black font-bold align-top">
                    {item.jenis_kerentanan}
                  </td>
                )}
                {catSpan > 0 && item.sub_kategori && (
                  <td rowSpan={catSpan} className="p-1.5 border-r border-black font-bold align-top w-24">
                    {item.jenis_kerentanan}
                  </td>
                )}
                {subSpan > 0 && (
                  <td rowSpan={subSpan} className="p-1.5 border-r border-black font-semibold align-top w-28">
                    {item.sub_kategori}
                  </td>
                )}
                <td className="p-1.5 border-r border-black align-top whitespace-nowrap">
                  {st === "Done" ? "☒" : "☐"} Done &nbsp; {st === "Not Done" ? "☒" : "☐"} Not Done &nbsp; {st === "N/A" ? "☒" : "☐"} N/A
                </td>
                <td className="p-1.5 align-top">
                  <div>{item.aktivitas}</div>
                  {item.keterangan && <div className="text-[8.5px] text-slate-600 mt-0.5">Catatan: {item.keterangan}</div>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
