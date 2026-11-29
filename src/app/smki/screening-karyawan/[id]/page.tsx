"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, Pencil, Printer, Loader2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { getScreeningKaryawanDetail, ScreeningKaryawanItem } from "@/services/api";
import { exportScreeningKaryawanToPdf } from "@/utils/smkiScreeningKaryawanPdf";
import ScreeningDetailCards from "@/components/smki/screening-karyawan/ScreeningDetailCards";

export default function DetailScreeningKaryawanPage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params?.id);

  const [data, setData] = useState<ScreeningKaryawanItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      try {
        const res = await getScreeningKaryawanDetail(id);
        if (res?.data) setData(res.data);
      } catch (err) {
        console.error("Gagal memuat detail:", err);
        toast.error("Gagal memuat data detail screening.");
      } finally {
        setLoading(false);
      }
    }

    if (id) loadDetail();
  }, [id]);

  const handleCetakBeritaAcara = async () => {
    if (!data) return;
    setIsExporting(true);
    try {
      toast.loading("Menyiapkan dokumen resmi...", { id: "pdf-export" });
      await exportScreeningKaryawanToPdf(data);
      toast.success("Dokumen Berita Acara berhasil dicetak / diunduh!", { id: "pdf-export" });
    } catch (err) {
      console.error("Gagal cetak PDF:", err);
      toast.error("Gagal mengekspor dokumen Berita Acara", { id: "pdf-export" });
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) {
    return (
      <ServiceRouteGuard requiredService="SMKI">
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400">
          <Loader2 size={32} className="animate-spin text-emerald-600 mb-3" />
          <span>Memuat informasi screening...</span>
        </div>
      </ServiceRouteGuard>
    );
  }

  if (!data) {
    return (
      <ServiceRouteGuard requiredService="SMKI">
        <div className="max-w-4xl mx-auto py-12 text-center text-slate-500">
          <AlertCircle size={40} className="mx-auto mb-3 text-rose-500" />
          <h2 className="text-base font-bold text-slate-800 dark:text-white">Data Tidak Ditemukan</h2>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Data screening karyawan yang Anda cari tidak tersedia atau telah dihapus.
          </p>
          <Link
            href="/smki/screening-karyawan"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <ChevronLeft size={16} />
            <span>Kembali ke Daftar</span>
          </Link>
        </div>
      </ServiceRouteGuard>
    );
  }

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="max-w-5xl mx-auto flex flex-col gap-6 pb-16 text-slate-800 dark:text-slate-100">
        <div>
          <Link
            href="/smki/screening-karyawan"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors"
          >
            <ChevronLeft size={16} />
            <span>Kembali ke Daftar</span>
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Detail Screening Karyawan
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Informasi lengkap peserta acara screening karyawan outsourcing.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => router.push(`/smki/screening-karyawan/${id}/edit`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm"
            >
              <Pencil size={14} />
              <span>Edit</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={handleCetakBeritaAcara}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#064e3b] hover:bg-[#047857] text-xs font-semibold text-white shadow-sm transition-colors disabled:opacity-50"
            >
              {isExporting ? <Loader2 size={15} className="animate-spin" /> : <Printer size={15} />}
              <span>Cetak Berita Acara</span>
            </button>
          </div>
        </div>

        <ScreeningDetailCards data={data} />
      </div>
    </ServiceRouteGuard>
  );
}
