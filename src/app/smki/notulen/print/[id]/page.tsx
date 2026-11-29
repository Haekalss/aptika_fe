"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Printer, ChevronLeft, FileDown, RefreshCw } from "lucide-react";
import { getSmkiNotulenById, exportSmkiNotulenDocx, SmkiNotulenData } from "@/services/api";
import { NotulenDocumentView } from "@/components/smki/notulen/NotulenDocumentView";

export default function PrintNotulenPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [notulen, setNotulen] = useState<SmkiNotulenData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  useEffect(() => {
    const loadNotulen = async () => {
      setIsLoading(true);
      try {
        const res = await getSmkiNotulenById(id);
        if (res.success && res.data) setNotulen(res.data);
      } catch (err) {
        console.error("Gagal memuat notulen untuk cetak:", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) loadNotulen();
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
    } finally {
      setIsExportingDocx(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-emerald-600" />
        <span className="text-sm font-medium text-slate-600">Menyiapkan format dokumen FR-011...</span>
      </div>
    );
  }

  if (!notulen) {
    return (
      <div className="text-center py-24 space-y-4">
        <p className="text-sm font-medium text-slate-600">Data notulen rapat tidak ditemukan.</p>
        <button
          onClick={() => router.push("/smki/notulen")}
          className="px-4 py-2 bg-[#065f46] text-white text-xs font-semibold rounded-xl"
        >
          Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:bg-white print:p-0">
      <div className="max-w-[210mm] mx-auto mb-6 flex items-center justify-between gap-4 print:hidden bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <button
          onClick={() => router.push(`/smki/notulen/${notulen.id}`)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
        >
          <ChevronLeft className="w-4 h-4 text-slate-500" />
          <span>Kembali ke Detail</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportDocx}
            disabled={isExportingDocx}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition disabled:opacity-50"
          >
            <FileDown className="w-4 h-4" />
            <span>Unduh Word (.docx)</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white text-xs font-semibold shadow-xs transition"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Dokumen (Print / PDF)</span>
          </button>
        </div>
      </div>

      <NotulenDocumentView notulen={notulen} />
    </div>
  );
}
