import React from "react";
import { FileText, User, CheckCircle2, Info } from "lucide-react";
import { ScreeningKaryawanItem } from "@/services/api";
import { formatTanggalIndo } from "@/utils/smkiScreeningKaryawanPdf";
import TteSpecimen from "@/components/smki/TteSpecimen";

const BULAN_PENDEK = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

function formatTimestampIndo(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${d.getDate()} ${BULAN_PENDEK[d.getMonth()]} ${d.getFullYear()}, ${hours}:${minutes}`;
}

interface ScreeningDetailCardsProps {
  data: ScreeningKaryawanItem;
}

export default function ScreeningDetailCards({ data }: ScreeningDetailCardsProps) {
  const isLengkap = data.kesimpulan === "Administrasi Lengkap";

  return (
    <>
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 border-b border-slate-100 dark:border-slate-800 pb-3">
          <FileText size={18} />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Informasi Dokumen</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-400 block mb-0.5">No. Dokumen</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white">FR-012/KOM.03.05/SANDIKAMI/</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-400 block mb-0.5">No. Revisi</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white">1.1</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-400 block mb-0.5">Tanggal Berlaku</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white">20 Januari 2022</span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 border-b border-slate-100 dark:border-slate-800 pb-3">
          <User size={18} />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Data Karyawan</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-4 gap-x-6">
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-400 block mb-0.5">Nama Karyawan</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white">{data.nama_karyawan}</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-400 block mb-0.5">Jabatan</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white">{data.jabatan?.nama_jabatan || "-"}</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-400 block mb-0.5">Bidang Penempatan</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white">{data.bidang?.nama_bidang || "-"}</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-400 block mb-0.5">Periode Tahun</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white">{data.tahun}</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-400 block mb-0.5">Tanggal Screening</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white">{formatTanggalIndo(data.tanggal_screening)}</span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 border-b border-slate-100 dark:border-slate-800 pb-3">
          <CheckCircle2 size={18} />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Hasil Pemeriksaan</h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-4 w-12 text-center">No</th>
                <th className="py-3 px-4 w-80">Item Pemeriksaan</th>
                <th className="py-3 px-4 w-28 text-center">Hasil</th>
                <th className="py-3 px-4">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {data.details && data.details.length > 0 ? (
                data.details.map((detail, idx) => (
                  <tr
                    key={detail.id_detail || idx}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-center text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                      {detail.item?.nama_item || `Item ${idx + 1}`}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {detail.status === "Ada" ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800">
                          Ada
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                          Tidak
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {detail.keterangan || "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    Rincian pemeriksaan belum tersedia.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
            <CheckCircle2 size={26} />
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
              KESIMPULAN AKHIR
            </span>
            <span
              className={`text-base font-extrabold mt-0.5 block ${
                isLengkap ? "text-slate-900 dark:text-white" : "text-amber-600 dark:text-amber-400"
              }`}
            >
              {data.kesimpulan}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-start gap-4">
          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 flex-shrink-0 mt-0.5">
            <Info size={20} />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block mb-1">Catatan Tambahan</span>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic">
              &ldquo;{data.catatan || "Karyawan memenuhi semua kriteria dokumen yang dipersyaratkan. Dokumen diverifikasi secara internal."}&rdquo;
            </p>
          </div>
        </div>
      </div>

      {(data.nama_verifikator || data.nip_verifikator) && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block mb-2">
            Petugas Verifikator
          </span>
          <div className="flex items-center gap-4">
            <div className="flex justify-start">
              <TteSpecimen nip={data.nip_verifikator || undefined} nama={data.nama_verifikator || undefined} width={180} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {data.nama_verifikator || "-"}
              </p>
              {data.nip_verifikator && <p className="text-xs text-slate-500">NIP. {data.nip_verifikator}</p>}
              {(data.ditandatangani_di || data.tanggal_ttd) && (
                <p className="text-xs text-slate-500">
                  {data.ditandatangani_di || "Bandung"},{" "}
                  {data.tanggal_ttd ? formatTanggalIndo(data.tanggal_ttd) : ""}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-2.5 text-xs">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Perubahan Terakhir</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {formatTimestampIndo(data.updated_at || data.created_at)}
          </span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Oleh</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">Admin (System)</span>
        </div>
      </div>
    </>
  );
}
