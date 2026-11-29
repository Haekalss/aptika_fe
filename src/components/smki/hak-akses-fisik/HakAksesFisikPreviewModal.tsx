"use client";

import React, { useRef } from "react";
import { X, Printer, Download } from "lucide-react";
import toast from "react-hot-toast";
import { HakAksesFisikItem, exportHakAksesFisikDocx } from "@/services/api";
import { HakAksesFisikPreviewPaper } from "./HakAksesFisikPreviewPaper";

interface Props {
  open: boolean;
  onClose: () => void;
  data: HakAksesFisikItem | null;
}

export default function HakAksesFisikPreviewModal({ open, onClose, data }: Props) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  if (!open || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadDocx = async () => {
    try {
      const blob = await exportHakAksesFisikDocx({ id: data.id });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FR-019_${(data.nama_pemohon || "Dokumen").replace(/\s+/g, "_")}.docx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Dokumen Word (.docx) berhasil diunduh!");
    } catch {
      toast.error("Gagal mengunduh dokumen Word.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200 print:p-0 print:static print:bg-white">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl overflow-hidden flex flex-col max-h-[96vh] print:max-h-none print:shadow-none print:border-none print:w-full print:rounded-none">
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 print:hidden">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Preview Dokumen Resmi: FR-019 Formulir Hak Akses Fisik
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Format resmi SMKI Dinas Komunikasi dan Informatika Provinsi Jawa Barat
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold text-xs transition-all shadow-xs"
            >
              <Printer size={14} />
              Cetak / PDF
            </button>
            <button
              onClick={handleDownloadDocx}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs transition-all shadow-xs"
            >
              <Download size={14} />
              Unduh Word (.docx)
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-200/50 dark:bg-slate-950 flex justify-center scrollbar-hide print:p-0 print:bg-white print:overflow-visible">
          <HakAksesFisikPreviewPaper data={data} printAreaRef={printAreaRef} />
        </div>

        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 print:hidden">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Nomor: <strong className="text-slate-800 dark:text-slate-200">{data.nomor_dokumen}</strong>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              Tutup Preview
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-extrabold text-xs hover:bg-slate-100 dark:hover:bg-slate-700 transition-all shadow-xs"
            >
              <Printer size={14} />
              Print / Cetak PDF
            </button>
            <button
              onClick={handleDownloadDocx}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md shadow-emerald-700/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Download size={14} />
              Unduh File Asli Word (.docx)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
