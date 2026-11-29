"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Printer, ChevronLeft, FileDown, RefreshCw } from "lucide-react";
import {
  getSmkiLaporanAuditDetail,
  exportSmkiLaporanAuditDocx,
  SmkiLaporanAudit,
} from "@/services/api";
import { LaporanAuditPrintDocument } from "@/components/smki/laporan-audit/LaporanAuditPrintDocument";

export default function PrintLaporanAuditPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [report, setReport] = useState<SmkiLaporanAudit | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const loadReport = async () => {
      setIsLoading(true);
      try {
        const res = await getSmkiLaporanAuditDetail(id);
        if (res.success && res.data) {
          setReport(res.data);
        }
      } catch (err) {
        console.error("Gagal memuat laporan audit untuk cetak:", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) loadReport();
  }, [id]);

  const handleExportDocx = async () => {
    if (!report) return;
    setIsExporting(true);
    try {
      const blob = await exportSmkiLaporanAuditDocx(report.id_laporan_audit);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FR-006_${report.nomor_laporan}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Gagal ekspor docx:", err);
    } finally {
      setIsExporting(false);
    }
  };

  const formatTanggalIndo = (dateStr?: string) => {
    if (!dateStr) return "XXXXX";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-emerald-600" />
        <span className="text-sm font-medium text-slate-600">
          Menyiapkan format dokumen FR-006...
        </span>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-24 space-y-4">
        <p className="text-sm font-medium text-slate-600">Data laporan audit tidak ditemukan.</p>
        <button
          onClick={() => router.push("/smki/laporan-audit")}
          className="px-4 py-2 bg-[#065f46] text-white text-xs font-semibold rounded-xl"
        >
          Kembali
        </button>
      </div>
    );
  }

  const unitKerjaName = report.nama_unit_kerja || report.unit_kerja?.nama_unit_kerja || "-";
  const auditorName = report.auditor || "Auditor";
  const auditeeName = report.auditee || "Auditee";
  const tglAuditFormatted = formatTanggalIndo(report.tanggal_audit);
  const todayFormatted = formatTanggalIndo(new Date().toISOString());

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:bg-white print:p-0">
      <div className="max-w-[210mm] mx-auto mb-6 flex items-center justify-between gap-4 print:hidden bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <button
          onClick={() => router.push(`/smki/laporan-audit/detail/${report.id_laporan_audit}`)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
        >
          <ChevronLeft className="w-4 h-4 text-slate-500" />
          <span>Kembali ke Detail</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportDocx}
            disabled={isExporting}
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

      <LaporanAuditPrintDocument
        report={report}
        unitKerjaName={unitKerjaName}
        auditorName={auditorName}
        auditeeName={auditeeName}
        tglAuditFormatted={tglAuditFormatted}
        todayFormatted={todayFormatted}
        formatTanggalIndo={formatTanggalIndo}
      />

      <style jsx global>{`
        @media print {
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
            font-size: 10pt;
          }
          aside,
          header,
          nav,
          .print\\:hidden {
            display: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 15mm 15mm 15mm 15mm;
          }
        }
      `}</style>
    </div>
  );
}
