"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Pencil, Printer, FileDown, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { getSmkiNotulenById, exportSmkiNotulenDocx, SmkiNotulenData } from "@/services/api";
import { NotulenDocumentView } from "@/components/smki/notulen/NotulenDocumentView";

export default function DetailNotulenPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [notulen, setNotulen] = useState<SmkiNotulenData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isExportingDocx, setIsExportingDocx] = useState<boolean>(false);

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      try {
        setLoading(true);
        const res = await getSmkiNotulenById(id);
        if (res.success && res.data) setNotulen(res.data);
      } catch (err: any) {
        console.error("Gagal memuat detail notulen:", err);
        toast.error("Gagal memuat detail notulen.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleExportDocx = async () => {
    if (!notulen || !notulen.id) return;
    setIsExportingDocx(true);
    try {
      const blob = await exportSmkiNotulenDocx(notulen.id);
      const cleanNomor = (notulen.nomor_notulen || "F10-SMKI").replace(/[^a-zA-Z0-9_\-]/g, "_");
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FR-011_${cleanNomor}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Gagal ekspor docx:", err);
      toast.error("Gagal mengunduh dokumen Word.");
    } finally {
      setIsExportingDocx(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 size={32} className="animate-spin text-emerald-500" />
        <span className="text-sm">Menyiapkan dokumen notulen...</span>
      </div>
    );
  }

  if (!notulen) {
    return (
      <div className="py-20 text-center text-slate-500">
        <AlertCircle size={36} className="mx-auto mb-2 text-rose-500" />
        <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">Notulen Tidak Ditemukan</h3>
        <button
          onClick={() => router.push("/smki/notulen")}
          className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
        >
          Kembali ke Daftar
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950/40 py-6 px-4 print:bg-white print:p-0">
      <div className="max-w-[210mm] mx-auto mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => router.push("/smki/notulen")}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
        >
          <ArrowLeft size={16} />
          <span>Kembali ke Daftar Notulen</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => router.push(`/smki/notulen/edit/${notulen.id}`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition shadow-xs"
          >
            <Pencil size={14} />
            <span>Edit Notulen</span>
          </button>

          <button
            onClick={handleExportDocx}
            disabled={isExportingDocx}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-400 text-xs font-semibold transition disabled:opacity-50"
          >
            {isExportingDocx ? <RefreshCw size={14} className="animate-spin" /> : <FileDown size={14} />}
            <span>Unduh Word (.docx)</span>
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white text-xs font-semibold shadow-xs transition"
          >
            <Printer size={15} />
            <span>Cetak Dokumen (Print / PDF)</span>
          </button>
        </div>
      </div>

      <NotulenDocumentView notulen={notulen} withShadow />
    </div>
  );
}
