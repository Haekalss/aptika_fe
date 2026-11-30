"use client";

import React from "react";
import Image from "next/image";
import { FileDown, X, ShieldCheck } from "lucide-react";
import TteSpecimen from "@/components/smki/TteSpecimen";
import { BeritaAcaraItem } from "@/services/api";
import {
  formatTanggalIndo,
  formatTanggalKalimat,
} from "@/components/smki/berita-acara/beritaAcaraDateUtils";

export function BeritaAcaraPreviewModal({
  isOpen,
  onClose,
  previewData,
  onExport,
}: {
  isOpen: boolean;
  onClose: () => void;
  previewData: BeritaAcaraItem | null;
  onExport: (item: BeritaAcaraItem) => void;
}) {
  if (!isOpen || !previewData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={20} className="text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Preview Dokumen Resmi FR014-SMKI
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-slate-100/60 dark:bg-slate-950 flex justify-center">
          <div className="bg-white text-slate-900 shadow-md border border-slate-200 w-full max-w-3xl p-8 sm:p-10 rounded-lg text-xs leading-relaxed">
            <div className="border border-black flex mb-6">
              <div className="w-28 p-3 border-r border-black flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 relative mb-1 flex items-center justify-center">
                  <Image
                    src="/logo-jabar.png"
                    alt="Logo Jabar"
                    width={48}
                    height={48}
                    className="object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
                <span className="text-[8px] font-bold tracking-wider leading-tight">
                  DISKOMINFO
                  <br />
                  PROVINSI JAWA BARAT
                </span>
              </div>

              <div className="flex-1 p-3 flex flex-col items-center justify-center text-center border-r border-black">
                <h2 className="text-base font-bold leading-tight uppercase">
                  Formulir Berita Acara Penghancuran
                  <br />
                  Media
                </h2>
              </div>

              <div className="w-48 text-[10px]">
                <div className="flex border-b border-black">
                  <div className="w-24 p-1.5 font-semibold border-r border-black">No. Dokumen</div>
                  <div className="w-24 p-1.5 font-bold truncate">
                    {previewData.nomor_dokumen || "FR014-SMKI"}
                  </div>
                </div>
                <div className="flex border-b border-black">
                  <div className="w-24 p-1.5 font-semibold border-r border-black">No. Revisi</div>
                  <div className="w-24 p-1.5">1.0</div>
                </div>
                <div className="flex">
                  <div className="w-24 p-1.5 font-semibold border-r border-black">Tanggal Berlaku</div>
                  <div className="w-24 p-1.5">
                    {formatTanggalIndo(previewData.tanggal_pelaksanaan)}
                  </div>
                </div>
              </div>
            </div>

            <p className="mb-4 text-justify font-normal">
              {formatTanggalKalimat(previewData.tanggal_pelaksanaan)}
            </p>

            <table className="w-full border-collapse border border-black mb-6 text-[11px]">
              <thead>
                <tr className="bg-slate-100 font-bold text-center">
                  <th className="border border-black p-2 w-10">No</th>
                  <th className="border border-black p-2 w-40 text-left">Nama Perangkat</th>
                  <th className="border border-black p-2 text-left">Spesifikasi/ Serial No.</th>
                  <th className="border border-black p-2 w-20">Jumlah</th>
                  <th className="border border-black p-2 w-48 text-left">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {previewData.detail_media && previewData.detail_media.length > 0 ? (
                  previewData.detail_media.map((item, i) => (
                    <tr key={i} className="align-top">
                      <td className="border border-black p-2 text-center">{i + 1}.</td>
                      <td className="border border-black p-2 font-medium">{item.nama_perangkat}</td>
                      <td className="border border-black p-2">
                        {item.spesifikasi || "-"}
                        {item.serial_number && (
                          <>
                            {" "}/ <span className="font-mono">S/N: {item.serial_number}</span>
                          </>
                        )}
                      </td>
                      <td className="border border-black p-2 text-center">
                        {item.jumlah} {item.satuan || "Unit"}
                      </td>
                      <td className="border border-black p-2">{item.keterangan || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="border border-black p-3 text-center text-slate-400">
                      Tidak ada rincian perangkat media
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="mb-10">
              <p className="font-bold mb-1">Alasan Penghancuran :</p>
              <p className="text-justify text-slate-800">
                {previewData.alasan_penghancuran ||
                  "Media/perangkat tersebut dilakukan penghancuran atau disposal karena mengalami kerusakan, sudah tidak digunakan, dan sebagian data di dalamnya sudah tidak diperlukan."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 pt-4">
              <div className="text-center">
                <p className="font-bold mb-2">Pelaksana,</p>
                {(previewData.nip_pelaksana || previewData.nama_pelaksana_display) && (
                  <div className="flex justify-center">
                    <TteSpecimen
                      nip={previewData.nip_pelaksana || undefined}
                      nama={previewData.nama_pelaksana_display}
                      width={200}
                    />
                  </div>
                )}
                <p className="font-bold underline text-xs mt-1">
                  {previewData.nama_pelaksana_display}
                </p>
                {previewData.nip_pelaksana && (
                  <p className="text-[10px] text-slate-600">NIP. {previewData.nip_pelaksana}</p>
                )}
                <p className="text-[10px] text-slate-600">Unit Pelaksana Teknis</p>
              </div>

              <div className="text-center">
                <p className="font-bold mb-2">Yang Mengetahui,</p>
                {(previewData.nip_diketahui || previewData.nama_diketahui_display) && (
                  <div className="flex justify-center">
                    <TteSpecimen
                      nip={previewData.nip_diketahui || undefined}
                      nama={previewData.nama_diketahui_display}
                      width={200}
                    />
                  </div>
                )}
                <p className="font-bold underline text-xs mt-1">
                  {previewData.nama_diketahui_display}
                </p>
                {previewData.nip_diketahui && (
                  <p className="text-[10px] text-slate-600">NIP. {previewData.nip_diketahui}</p>
                )}
                <p className="text-[10px] text-slate-600">Pengawas / Penanggung Jawab</p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onExport(previewData)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-sm"
          >
            <FileDown size={15} />
            <span>Ekspor ke Word (.docx)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
