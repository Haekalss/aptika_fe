"use client";

import TteSpecimen from "@/components/smki/TteSpecimen";
import { SmkiLaporanAudit } from "@/services/api";

interface LaporanAuditPrintDocumentProps {
  report: SmkiLaporanAudit;
  unitKerjaName: string;
  auditorName: string;
  auditeeName: string;
  tglAuditFormatted: string;
  todayFormatted: string;
  formatTanggalIndo: (dateStr?: string) => string;
}

export function LaporanAuditPrintDocument({
  report,
  unitKerjaName,
  auditorName,
  auditeeName,
  tglAuditFormatted,
  todayFormatted,
  formatTanggalIndo,
}: LaporanAuditPrintDocumentProps) {
  const hasDetails = Boolean(report.detail_temuans && report.detail_temuans.length > 0);

  return (
    <div className="max-w-[210mm] mx-auto bg-white p-[20mm] shadow-lg print:shadow-none print:p-0 print:max-w-none text-slate-900 font-sans text-[11pt] leading-normal print:w-full space-y-6">
      <div className="border border-black">
        <table className="w-full border-collapse">
          <tbody>
            <tr>
              <td className="w-28 p-2 border-r border-black text-center align-middle">
                <img
                  src="/logo-fr047.png"
                  alt="Logo Jabar"
                  className="w-16 h-auto mx-auto object-contain"
                  onError={(e: any) => {
                    e.target.onerror = null;
                    e.target.src = "/logo.png";
                  }}
                />
              </td>
              <td className="p-3 border-r border-black text-center align-middle">
                <h2 className="text-base font-bold tracking-wide uppercase text-slate-900">
                  FORM LAPORAN AUDIT
                </h2>
              </td>
              <td className="w-56 p-2 text-[9pt] align-middle">
                <table className="w-full text-left">
                  <tbody>
                    <tr>
                      <td className="font-semibold py-0.5 w-24">No.Dokumen</td>
                      <td className="py-0.5">: FR-006/KOM.03.05/SANDIKAMI</td>
                    </tr>
                    <tr>
                      <td className="font-semibold py-0.5">No.Revisi</td>
                      <td className="py-0.5">: 2.1</td>
                    </tr>
                    <tr>
                      <td className="font-semibold py-0.5">Tanggal Berlaku</td>
                      <td className="py-0.5">: 11 September 2023</td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="text-center pt-2 pb-1">
        <h1 className="text-base font-bold tracking-wider underline uppercase text-slate-900">
          LAPORAN AUDIT INTERNAL
        </h1>
      </div>

      <div className="space-y-1.5 text-justify text-[10pt] leading-relaxed">
        <h3 className="font-bold text-slate-900">A. Latar Belakang</h3>
        <p className="pl-4">
          Audit internal merupakan salah satu persyaratan ISO/IEC 27001:2022 yang harus dipenuhi oleh Dinas Komunikasi dan Informatika Provinsi Jawa Barat sebagai bentuk dari evaluasi kinerja sistem manajemen. Audit internal dimaksudkan untuk meninjau tingkat kesesuaian dan efektivitas penerapan Sistem Manajemen Keamanan Informasi (SMKI) yang telah diimplementasikan.
        </p>
      </div>

      <div className="space-y-1.5 text-justify text-[10pt] leading-relaxed">
        <h3 className="font-bold text-slate-900">B. Tujuan</h3>
        <p className="pl-4">
          Audit internal merupakan bagian dari proses implementasi SMKI yang diterapkan oleh Dinas Komunikasi dan Informatika Provinsi Jawa Barat dengan tujuan sebagai berikut :
        </p>
        <ol className="list-decimal pl-9 space-y-0.5">
          <li>Memeriksa kesesuaian atau ketidaksesuaian persyaratan standar.</li>
          <li>Memeriksa kesesuaian pencapaian tujuan keamanan informasi yang telah ditentukan.</li>
          <li>Menemukan peluang perbaikan dari proses implementasi SMKI sehingga tercapai perbaikan berkelanjutan.</li>
        </ol>
      </div>

      <div className="space-y-1.5 text-justify text-[10pt] leading-relaxed">
        <h3 className="font-bold text-slate-900">
          C. Waktu Pelaksanaan dan Ruang Lingkup Audit
        </h3>
        <p className="pl-4">
          Pelaksanaan audit internal SMKI Dinas Komunikasi dan Informatika Provinsi Jawa Barat dilakukan oleh Tim Audit Internal. Audit internal dilakukan pada tanggal <span className="font-semibold">{tglAuditFormatted}</span>. (jadwal disesuaikan dengan ketersediaan waktu dan kesepakatan antara auditor dan auditee) Ruang lingkup audit mencakup ke beberapa unit kerja terkait, diantaranya : <span className="font-semibold">{unitKerjaName}</span>.
        </p>
      </div>

      <div className="space-y-2 text-justify text-[10pt] leading-relaxed">
        <h3 className="font-bold text-slate-900">D. Hasil Audit dan Tindak Lanjut</h3>
        <p className="pl-4">
          Selama proses audit internal yang telah dilakukan ditemukan beberapa temuan dengan keterangan sebagai berikut :
        </p>
        <div className="pl-8 space-y-0.5 font-medium">
          <div className="grid grid-cols-[140px_10px_1fr]">
            <span>Temuan Major</span>
            <span>:</span>
            <span className="font-bold text-rose-700">{report.temuan_major}</span>
          </div>
          <div className="grid grid-cols-[140px_10px_1fr]">
            <span>Temuan Minor</span>
            <span>:</span>
            <span className="font-bold text-amber-700">{report.temuan_minor}</span>
          </div>
          <div className="grid grid-cols-[140px_10px_1fr]">
            <span>OFI</span>
            <span>:</span>
            <span className="font-bold text-emerald-700">{report.ofi}</span>
          </div>
        </div>

        <p className="pl-4 pt-1">Adapun rincian dari temuan tersebut adalah :</p>

        <div className="w-80 ml-4 border border-black text-[9pt] my-2">
          <table className="w-full border-collapse">
            <tbody>
              <tr className="border-b border-black">
                <td className="py-1 px-2.5 font-semibold w-24 border-r border-black">Unit Kerja</td>
                <td className="py-1 px-2.5">{unitKerjaName}</td>
              </tr>
              <tr className="border-b border-black">
                <td className="py-1 px-2.5 font-semibold border-r border-black">Auditor:</td>
                <td className="py-1 px-2.5">{auditorName}</td>
              </tr>
              <tr>
                <td className="py-1 px-2.5 font-semibold border-r border-black">Auditee:</td>
                <td className="py-1 px-2.5">{auditeeName}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-2">
          <table className="w-full border border-black border-collapse text-[9pt]">
            <thead>
              <tr className="bg-[#00875a] text-white print:bg-[#00875a] print:text-white border-b border-black">
                <th className="py-2 px-2 text-center w-8 border-r border-black">No</th>
                <th className="py-2 px-2 text-center w-28 border-r border-black">
                  Tanggal Audit Internal
                </th>
                <th className="py-2 px-2 text-center w-28 border-r border-black">
                  Kategori Temuan
                </th>
                <th className="py-2 px-2 text-center w-36 border-r border-black">
                  Klausul/ Annex Terkait
                </th>
                <th className="py-2 px-3 text-center border-r border-black">Deskripsi Temuan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black">
              {hasDetails ? (
                report.detail_temuans!.map((d, i) => (
                  <tr key={d.id_detail_temuan || i} className="align-top">
                    <td className="py-2 px-2 text-center border-r border-black font-medium">
                      {i + 1}
                    </td>
                    <td className="py-2 px-2 text-center border-r border-black">
                      {formatTanggalIndo(d.tanggal_audit)}
                    </td>
                    <td className="py-2 px-2 text-center border-r border-black font-semibold">
                      {d.kategori_temuan || "-"}
                    </td>
                    <td className="py-2 px-2 border-r border-black font-medium">
                      {d.klausul_annex || "-"}
                    </td>
                    <td className="py-2 px-3 space-y-1">
                      <p>{d.deskripsi_temuan || "-"}</p>
                      {d.rekomendasi && (
                        <p className="text-[8.5pt] italic text-slate-700 pt-1">
                          <span className="font-semibold">Rekomendasi:</span> {d.rekomendasi}
                        </p>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-3 text-center italic text-slate-500">
                    Tidak ada rincian temuan audit.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="pt-6 text-[10pt] break-inside-avoid">
        <div className="grid grid-cols-2 text-center gap-12">
          <div>
            <p>Bandung, {todayFormatted}</p>
            <p className="font-medium mt-1 mb-2">Auditor,</p>
            <div className="flex justify-center">
              <TteSpecimen nama={auditorName} width={260} />
            </div>
          </div>
          <div>
            <p>Bandung, {todayFormatted}</p>
            <p className="font-medium mt-1 mb-2">Auditee,</p>
            <div className="flex justify-center">
              <TteSpecimen nama={auditeeName} width={260} />
            </div>
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-300 text-[8pt] text-slate-500 flex items-center justify-between">
        <span>Klasifikasi : INTERNAL</span>
        <span>Halaman 1 dari 1</span>
      </div>
    </div>
  );
}
