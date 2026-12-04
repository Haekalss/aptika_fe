"use client";

import { Fragment } from "react";
import { SmkiFormulirHardening } from "@/services/api";

interface HardeningPrintSheetProps {
  doc: SmkiFormulirHardening;
}

function getCategoryNumber(kategori: string): number {
  const map: Record<string, number> = {
    "Sistem Operasi": 1,
    "Perlindungan Kata Sandi": 2,
    "Perangkat Lunak": 3,
    "Kontrol Akses": 4,
    "Keamanan Fisik": 5,
    "Penyimpanan": 6,
  };
  return map[kategori] || 1;
}

function formatTanggalCetak(tgl?: string | null): string {
  if (!tgl) return "-";
  const d = new Date(tgl);
  if (isNaN(d.getTime())) return String(tgl);
  const bulan = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}

function isChecklistPass(val?: string | null): boolean {
  const norm = (val || "").toLowerCase().trim();
  return ["pass", "sesuai", "ada", "1", "true", "ya"].includes(norm);
}

export default function HardeningPrintSheet({ doc }: HardeningPrintSheetProps) {
  const tglTerbit = doc.tanggal_terbit ? formatTanggalCetak(doc.tanggal_terbit) : "24 Oktober 2024";
  const tglPengesahan = formatTanggalCetak(doc.tanggal_pengesahan || doc.tanggal_check);

  return (
    <div
      className="w-full bg-white text-black leading-normal"
      style={{
        backgroundColor: "#ffffff",
        color: "#000000",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <div className="p-6 sm:p-8">
        {/* KOP SURAT FR-047 */}
        <table
          className="w-full mb-3 text-center"
          style={{ borderCollapse: "collapse", border: "1px solid #000000" }}
        >
          <tbody>
            <tr>
              <td
                rowSpan={3}
                className="w-[18%] p-2 text-center align-middle"
                style={{ border: "1px solid #000000", verticalAlign: "middle", textAlign: "center" }}
              >
                <img
                  src="/logo-fr047.png"
                  alt="Logo Diskominfo Jawa Barat"
                  className="w-16 h-auto object-contain mx-auto"
                />
              </td>
              <td
                rowSpan={3}
                className="w-[42%] p-2.5 text-center align-middle"
                style={{ border: "1px solid #000000", verticalAlign: "middle", textAlign: "center" }}
              >
                <h2 className="text-sm font-bold tracking-normal text-black uppercase leading-tight">
                  FORMULIR HARDENING<br />PENGECEKAN ASET
                </h2>
              </td>
              <td className="w-[16%] px-2 py-1 text-[10px] text-left align-middle" style={{ border: "1px solid #000000", verticalAlign: "middle" }}>
                No. Dokumen
              </td>
              <td className="w-[4%] px-1 py-1 text-[10px] text-center align-middle" style={{ border: "1px solid #000000", textAlign: "center", verticalAlign: "middle" }}>
                :
              </td>
              <td className="w-[20%] px-2 py-1 text-[10px] font-mono text-left align-middle" style={{ border: "1px solid #000000", verticalAlign: "middle" }}>
                {doc.no_dokumen || "FR-047/KOM.03.05/SANDIKAMI"}
              </td>
            </tr>
            <tr>
              <td className="px-2 py-1 text-[10px] text-left align-middle" style={{ border: "1px solid #000000", verticalAlign: "middle" }}>
                No. Revisi
              </td>
              <td className="px-1 py-1 text-[10px] text-center align-middle" style={{ border: "1px solid #000000", textAlign: "center", verticalAlign: "middle" }}>
                :
              </td>
              <td className="px-2 py-1 text-[10px] text-left align-middle" style={{ border: "1px solid #000000", verticalAlign: "middle" }}>
                {doc.no_revisi || "0.0"}
              </td>
            </tr>
            <tr>
              <td className="px-2 py-1 text-[10px] text-left align-middle" style={{ border: "1px solid #000000", verticalAlign: "middle" }}>
                Tanggal Terbit
              </td>
              <td className="px-1 py-1 text-[10px] text-center align-middle" style={{ border: "1px solid #000000", textAlign: "center", verticalAlign: "middle" }}>
                :
              </td>
              <td className="px-2 py-1 text-[10px] text-left align-middle" style={{ border: "1px solid #000000", verticalAlign: "middle" }}>
                {tglTerbit}
              </td>
            </tr>
          </tbody>
        </table>

        {/* TABEL METADATA ASET */}
        <table className="w-full border border-black mb-3 text-[11px] border-collapse">
          <tbody>
            <tr className="border-b border-black">
              <td className="w-32 p-1.5 border-r border-black">Nomor Aset</td>
              <td className="w-4 p-1.5 text-center border-r border-black">:</td>
              <td className="p-1.5 font-medium">{doc.nomor_aset || "-"}</td>
            </tr>
            <tr className="border-b border-black">
              <td className="p-1.5 border-r border-black">Jenis Aset*</td>
              <td className="p-1.5 text-center border-r border-black">:</td>
              <td className="p-1.5 font-medium">{doc.jenis_aset || "Laptop/PC"}</td>
            </tr>
            <tr>
              <td className="p-1.5 border-r border-black">Merek/Tipe</td>
              <td className="p-1.5 text-center border-r border-black">:</td>
              <td className="p-1.5 font-medium">{doc.merek_tipe || "-"}</td>
            </tr>
          </tbody>
        </table>

        {/* TABEL HARDENING CHECKLIST */}
        <table className="w-full border border-black text-[10px] border-collapse mb-3">
          <thead>
            <tr className="border-b border-black font-bold">
              <th className="p-1.5 w-10 border-r border-black text-center font-bold">No</th>
              <th className="p-1.5 border-r border-black text-left font-bold">Pengecekan</th>
              <th className="p-1.5 w-20 border-r border-black text-center font-bold">Checklist</th>
              <th className="p-1.5 w-44 text-left font-bold">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {(doc.checklists || []).map((item, idx) => {
              const isNewCategory = idx === 0 || doc.checklists![idx - 1].kategori !== item.kategori;
              const catNumber = getCategoryNumber(item.kategori);
              const pass = isChecklistPass(item.checklist);

              return (
                <Fragment key={idx}>
                  {isNewCategory && (
                    <tr className="border-b border-black font-bold">
                      <td className="p-1.5 text-center border-r border-black font-bold">{catNumber}</td>
                      <td className="p-1.5 font-bold border-r border-black">{item.kategori}</td>
                      <td className="p-1.5 border-r border-black"></td>
                      <td className="p-1.5"></td>
                    </tr>
                  )}
                  <tr className="border-b border-black">
                    <td className="p-1.5 text-center border-r border-black"></td>
                    <td className="p-1.5 border-r border-black">{item.item_pengecekan}</td>
                    <td className="p-1.5 border-r border-black text-center font-bold">
                      {pass ? "✓" : "-"}
                    </td>
                    <td className="p-1.5">{item.keterangan || "-"}</td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>

        {/* CATATAN & PENGESAHAN */}
        <div className="flex justify-between items-start pt-1 text-[10px] leading-relaxed">
          <div className="space-y-0.5">
            <div className="italic">Checklist hardening</div>
            <div className="italic text-[9px] text-black">*Coret salah satu</div>
          </div>
          <div className="w-64 text-left pl-6">
            <div>
              {doc.kota || "Bandung"}, {tglPengesahan}
            </div>
            <div className="mt-0.5">Specimen pembuat,</div>
            <div className="h-14"></div>
            <div className="font-bold">( {doc.nama_auditor || "Tim IT Security"} )</div>
            {doc.nip_auditor && (
              <div className="text-[9px] text-black">NIP. {doc.nip_auditor}</div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="border-t border-black mt-8 pt-1 flex justify-between text-[9px] text-black">
          <span>Klasifikasi: INTERNAL</span>
          <span>Hal 1 dari 1 hal</span>
        </div>
      </div>
    </div>
  );
}
