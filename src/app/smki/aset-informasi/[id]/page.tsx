"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  getAsetInformasiDetail,
  exportAsetInformasiExcel,
  FormulirAsetInformasiItem,
} from "@/services/smki/asetInformasiService";
import DetailActionBar from "@/components/smki/aset-informasi/DetailActionBar";
import UnitKerjaPrintSheet from "@/components/smki/aset-informasi/UnitKerjaPrintSheet";
import IntangiblePrintSheet from "@/components/smki/aset-informasi/IntangiblePrintSheet";

export default function DetailAsetInformasiPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [formulir, setFormulir] = useState<FormulirAsetInformasiItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isExportingExcel, setIsExportingExcel] = useState<boolean>(false);

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      try {
        setLoading(true);
        const res = await getAsetInformasiDetail(id);
        if (res.status === "success" && res.data) {
          setFormulir(res.data);
        }
      } catch (err: any) {
        console.error("Gagal memuat detail aset informasi:", err);
        toast.error("Gagal memuat dokumen aset informasi.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = async () => {
    if (!formulir || !formulir.id) return;
    setIsExportingExcel(true);
    try {
      const blob = await exportAsetInformasiExcel(formulir.id);
      const cleanNomor = (formulir.no_formulir || "FR-028").replace(/[^a-zA-Z0-9_\-]/g, "_");
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `FR-028_${cleanNomor}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("File Excel berhasil diunduh!");
    } catch (err) {
      console.error("Gagal ekspor Excel:", err);
      toast.error("Gagal mengunduh dokumen Excel.");
    } finally {
      setIsExportingExcel(false);
    }
  };

  const formatTanggalIndo = (dateStr?: string) => {
    if (!dateStr) return "";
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

  if (loading) {
    return (
      <ServiceRouteGuard requiredService="SMKI">
        <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-3">
          <Loader2 size={32} className="animate-spin text-emerald-600" />
          <span className="text-sm">Menyiapkan lembar dokumen fisik FR-028...</span>
        </div>
      </ServiceRouteGuard>
    );
  }

  if (!formulir) {
    return (
      <ServiceRouteGuard requiredService="SMKI">
        <div className="py-20 text-center text-slate-500">
          <AlertCircle size={36} className="mx-auto mb-2 text-rose-500" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">
            Dokumen Formulir Tidak Ditemukan
          </h3>
          <button
            onClick={() => router.push("/smki/aset-informasi")}
            className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
          >
            Kembali ke Daftar
          </button>
        </div>
      </ServiceRouteGuard>
    );
  }

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950/40 py-6 px-4 print:bg-white print:p-0 print:m-0">
        <style jsx global>{`
          @media print {
            @page {
              size: A4 landscape;
              margin: 8mm 10mm;
            }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
            .print-page {
              page-break-after: always;
              break-after: page;
              min-height: 100%;
              box-sizing: border-box;
            }
            .print-page:last-child {
              page-break-after: avoid;
              break-after: avoid;
            }
          }
        `}</style>

        <DetailActionBar
          formulirId={formulir.id}
          isExportingExcel={isExportingExcel}
          onBack={() => router.push("/smki/aset-informasi")}
          onEdit={(fid) => router.push(`/smki/aset-informasi/edit/${fid}`)}
          onExportExcel={handleExportExcel}
          onPrint={handlePrint}
        />

        <div className="max-w-[297mm] mx-auto bg-white p-8 sm:p-10 print:p-0 print:m-0 print:w-full print:max-w-none text-slate-900 font-sans text-[9pt] leading-normal shadow-lg print:shadow-none space-y-12 print:space-y-0">
          <UnitKerjaPrintSheet
            bidangNama={formulir.bidang_nama}
            items={formulir.unit_kerja_details || []}
          />
          <IntangiblePrintSheet
            noFormulir={formulir.no_formulir}
            revisi={formulir.revisi}
            tanggalFormatted={formatTanggalIndo(formulir.tanggal)}
            items={formulir.intangible_details || []}
          />
        </div>
      </div>
    </ServiceRouteGuard>
  );
}
