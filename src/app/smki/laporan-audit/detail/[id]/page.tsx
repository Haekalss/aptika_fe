"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Printer, ChevronLeft, AlertCircle, RefreshCw, FileDown } from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  getSmkiLaporanAuditDetail,
  exportSmkiLaporanAuditDocx,
  SmkiLaporanAudit,
} from "@/services/api";
import { LaporanAuditDetailSummary } from "@/components/smki/laporan-audit/LaporanAuditDetailSummary";
import { LaporanAuditDetailFindings } from "@/components/smki/laporan-audit/LaporanAuditDetailFindings";

export default function DetailLaporanAuditPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [report, setReport] = useState<SmkiLaporanAudit | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      setIsLoading(true);
      try {
        const res = await getSmkiLaporanAuditDetail(id);
        if (res.success && res.data) {
          setReport(res.data);
        }
      } catch (err) {
        console.error("Gagal memuat detail laporan audit:", err);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) loadDetail();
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
      console.error("Gagal unduh docx:", err);
    } finally {
      setIsExporting(false);
    }
  };

  const formatTanggalIndo = (dateStr?: string) => {
    if (!dateStr) return "-";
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
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-emerald-600" />
        <span className="text-sm font-medium text-slate-600">
          Memuat detail laporan audit...
        </span>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-24 space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Laporan Audit Tidak Ditemukan</h2>
        <button
          onClick={() => router.push("/smki/laporan-audit")}
          className="px-4 py-2 bg-[#065f46] text-white text-xs font-semibold rounded-xl"
        >
          Kembali ke Daftar
        </button>
      </div>
    );
  }

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="space-y-6 pb-16 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <span
                onClick={() => router.push("/smki/laporan-audit")}
                className="hover:text-emerald-700 cursor-pointer transition"
              >
                AUDIT
              </span>
              <span>&gt;</span>
              <span className="text-slate-900">DETAIL LAPORAN</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Detail Laporan Audit
            </h1>
            <p className="text-xs text-slate-500">
              Nomor Dokumen:{" "}
              <span className="font-bold text-emerald-700">{report.nomor_laporan}</span> | Status:{" "}
              <span className="font-semibold text-slate-800">{report.status}</span>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => router.push("/smki/laporan-audit")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              <ChevronLeft className="w-4 h-4 text-slate-500" />
              <span>Kembali ke Daftar</span>
            </button>

            <button
              onClick={handleExportDocx}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition disabled:opacity-50"
            >
              <FileDown className="w-4 h-4" />
              <span>Unduh Word (.docx)</span>
            </button>

            <button
              onClick={() => router.push(`/smki/laporan-audit/print/${report.id_laporan_audit}`)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white text-xs font-semibold shadow-xs transition"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Laporan</span>
            </button>
          </div>
        </div>

        <LaporanAuditDetailSummary report={report} formatTanggalIndo={formatTanggalIndo} />
        <LaporanAuditDetailFindings report={report} />
      </div>
    </ServiceRouteGuard>
  );
}
