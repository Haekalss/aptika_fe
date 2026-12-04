"use client";

import React, { useState, useEffect, useMemo, use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Edit,
  Printer,
  Download,
  Loader2,
  FileText,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ShieldCheck,
  Building2,
  Calendar,
  User,
  Globe,
} from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import RekomendasiText from "@/components/smki/RekomendasiText";
import {
  getRekomendasiKeamananWebDetail,
  exportRekomendasiKeamananWebDocx,
  RekomendasiKeamananWebItem,
} from "@/services/smki/rekomendasiKeamananWebService";

export default function DetailRekomendasiKeamananWebPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [formulir, setFormulir] = useState<RekomendasiKeamananWebItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [activeCategory, setActiveCategory] = useState("A");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await getRekomendasiKeamananWebDetail(id);
        if (res.status === "success") {
          setFormulir(res.data);
        }
      } catch (err: any) {
        toast.error("Gagal memuat detail evaluasi keamanan web");
        router.push("/smki/rekomendasi-keamanan-web");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, router]);

  // Handler Download Dokumen Word (.docx)
  const handleExportDocx = async () => {
    if (!formulir) return;
    setIsExporting(true);
    try {
      const blob = await exportRekomendasiKeamananWebDocx(formulir.id);
      const safeApp = (formulir.nama_aplikasi || "Web").replace(/[^a-zA-Z0-9_\-]/g, "_");
      const filename = `FR-041_Rekomendasi_Keamanan_Web_${safeApp}.docx`;

      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Dokumen Word FR-041 berhasil diunduh!");
    } catch (err: any) {
      toast.error("Gagal mengunduh dokumen Word.");
    } finally {
      setIsExporting(false);
    }
  };

  // Handler Print / Simpan sebagai PDF
  const handlePrint = () => {
    window.print();
  };

  // Daftar Kategori Unik A s/d M
  const categories = useMemo(() => {
    if (!formulir?.checklists) return [];
    const map = new Map<string, string>();
    formulir.checklists.forEach((item) => {
      if (!map.has(item.kategori_kode)) {
        map.set(item.kategori_kode, item.kategori_nama);
      }
    });
    return Array.from(map.entries()).map(([kode, nama]) => ({
      kode,
      nama,
    }));
  }, [formulir]);

  // Checklist pada Kategori yang Aktif (untuk tampilan web)
  const currentCategoryItems = useMemo(() => {
    if (!formulir?.checklists) return [];
    return formulir.checklists.filter((item) => item.kategori_kode === activeCategory);
  }, [formulir, activeCategory]);

  return (
    <ServiceRouteGuard>
      {/* CSS Spesifik untuk Print / PDF agar presisi 100% seperti Template Word */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 1.2cm 1.2cm 1.5cm 1.2cm;
          }

          body {
            background: #ffffff !important;
            color: #000000 !important;
            font-family: Arial, Helvetica, sans-serif !important;
            font-size: 9pt !important;
            line-height: 1.25 !important;
          }

          /* Sembunyikan elemen non-cetak */
          header, aside, nav, .no-print {
            display: none !important;
          }

          /* Tampilkan wrapper cetak */
          .print-area {
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .screen-only {
            display: none !important;
          }

          /* Styling Tabel Cetak Word */
          table.fr041-table {
            width: 100% !important;
            border-collapse: collapse !important;
            page-break-inside: auto !important;
            font-family: Arial, Helvetica, sans-serif !important;
          }

          table.fr041-table tr {
            page-break-inside: avoid !important;
            page-break-after: auto !important;
          }

          table.fr041-table thead {
            display: table-header-group !important;
          }

          table.fr041-table th {
            background-color: #d7e3bc !important;
            color: #000000 !important;
            font-weight: bold !important;
            text-align: center !important;
            border: 1px solid #000000 !important;
            padding: 5px 6px !important;
            font-size: 9.5pt !important;
          }

          table.fr041-table td {
            border: 1px solid #000000 !important;
            padding: 4px 6px !important;
            vertical-align: top !important;
            font-size: 8.5pt !important;
          }

          .category-row td {
            background-color: #f2f2f2 !important;
            font-weight: bold !important;
            font-size: 9pt !important;
          }
        }

        @media screen {
          .print-area {
            display: none;
          }
        }
      `}</style>

      {/* ========================================================= */}
      {/* TAMPILAN SCREEN INTERAKTIF (Browser View)                 */}
      {/* ========================================================= */}
      <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 screen-only">
        {/* Top Bar Navigasi & Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/smki/rekomendasi-keamanan-web")}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-sm cursor-pointer"
              title="Kembali ke Daftar"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  FR-041 SMKI
                </span>
                <span className="text-xs text-slate-400">Pratinjau Hasil Penilaian</span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-slate-800 dark:text-white">
                Rekomendasi Keamanan Aplikasi SPBE Web
              </h1>
            </div>
          </div>

          {formulir && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => router.push(`/smki/rekomendasi-keamanan-web/edit/${formulir.id}`)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Edit size={14} />
                <span>Edit Data</span>
              </button>

              <button
                type="button"
                onClick={handleExportDocx}
                disabled={isExporting}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isExporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                <span>Unduh Word (.docx)</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                <Printer size={14} />
                <span>Cetak / PDF</span>
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 size={32} className="animate-spin text-emerald-600" />
            <span className="text-xs font-medium">Memuat rincian evaluasi...</span>
          </div>
        ) : !formulir ? (
          <div className="py-20 text-center text-slate-500">Data evaluasi tidak ditemukan.</div>
        ) : (
          <div className="space-y-6">
            {/* Header Card Detail Dokumen */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 flex-shrink-0">
                    <Globe size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      {formulir.no_dokumen} • Rev {formulir.no_revisi || "0.0"}
                    </div>
                    <h1 className="text-xl font-extrabold text-slate-800 dark:text-white">
                      {formulir.nama_aplikasi}
                    </h1>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <Building2 size={13} />
                      <span>Instansi: <strong>{formulir.nama_instansi}</strong></span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Skor Kepatuhan</div>
                    <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                      {formulir.compliance_score}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid Metadata PIC & Tanggal */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-1">
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40">
                  <User size={16} className="text-slate-400" />
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">PIC Penilai</div>
                    <div className="font-bold text-slate-700 dark:text-slate-200">{formulir.pic}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40">
                  <FileText size={16} className="text-slate-400" />
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Jabatan</div>
                    <div className="font-bold text-slate-700 dark:text-slate-200">{formulir.jabatan || "-"}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40">
                  <Calendar size={16} className="text-slate-400" />
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Tanggal Asesmen</div>
                    <div className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                      {formulir.tanggal_penilaian}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Score Banner */}
            <div className="bg-gradient-to-r from-emerald-900 to-teal-900 rounded-2xl p-4 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-emerald-300" size={28} />
                <div>
                  <div className="text-xs text-emerald-200 font-semibold uppercase">Ringkasan Hasil Evaluasi Keamanan Web</div>
                  <div className="text-sm font-medium">
                    Total {formulir.total_done + formulir.total_not_done + formulir.total_na} Butir Rekomendasi Teruji
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 px-3 py-1.5 rounded-xl border border-emerald-400/30">
                  <CheckCircle2 size={14} className="text-emerald-300" />
                  <span>Done: <strong>{formulir.total_done}</strong></span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-rose-500/20 px-3 py-1.5 rounded-xl border border-rose-400/30">
                  <XCircle size={14} className="text-rose-300" />
                  <span>Not Done: <strong>{formulir.total_not_done}</strong></span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-slate-500/20 px-3 py-1.5 rounded-xl border border-slate-400/30">
                  <HelpCircle size={14} className="text-slate-300" />
                  <span>N/A: <strong>{formulir.total_na}</strong></span>
                </span>
              </div>
            </div>

            {/* Tab Bar Kategori A s/d M */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {categories.map((cat) => {
                const isActive = activeCategory === cat.kode;
                return (
                  <button
                    key={cat.kode}
                    type="button"
                    onClick={() => setActiveCategory(cat.kode)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <span className="w-5 h-5 rounded-md bg-black/10 flex items-center justify-center text-[10px]">
                      {cat.kode}
                    </span>
                    <span>{cat.nama}</span>
                  </button>
                );
              })}
            </div>

            {/* Tampilan Per Kategori Aktif di Web */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <span>Kategori {activeCategory}:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {categories.find((c) => c.kode === activeCategory)?.nama}
                  </span>
                  <span className="text-xs font-normal text-slate-400">
                    ({currentCategoryItems.length} butir instrumen)
                  </span>
                </h3>
              </div>

              <div className="space-y-3">
                {currentCategoryItems.map((item) => (
                  <div
                    key={`${item.kategori_kode}-${item.nomor_butir}`}
                    className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                          {item.nomor_butir}
                        </span>
                        <div className="flex-1">
                          <RekomendasiText text={item.rekomendasi} />
                        </div>
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold flex-shrink-0 ${
                          item.status === "Done"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300/50"
                            : item.status === "Not Done"
                            ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300/50"
                            : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300/50"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    {/* Evidence View */}
                    <div className="pt-2 border-t border-slate-200/50 dark:border-slate-700/50 flex items-start gap-2 text-xs">
                      <span className="font-bold text-slate-400 text-[10px] uppercase flex-shrink-0 mt-0.5">
                        Evidence:
                      </span>
                      <p className="text-slate-600 dark:text-slate-400 italic">
                        {item.evidence || "— (Belum ada catatan evidence)"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* TAMPILAN KHUSUS CETAK / PDF (IDENTIK 100% PERSIS DENGAN FORMAT TEMPLATE WORD) */}
      {/* ========================================================================= */}
      {formulir && (
        <div className="print-area">
          {/* 1. KOP DOKUMEN HEADER RESMI (Sama dengan Header Word) */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "16px",
              fontFamily: "Arial, Helvetica, sans-serif",
            }}
          >
            <colgroup>
              <col style={{ width: "16%" }} />
              <col style={{ width: "48%" }} />
              <col style={{ width: "15%" }} />
              <col style={{ width: "3%" }} />
              <col style={{ width: "18%" }} />
            </colgroup>
            <tbody>
              <tr>
                <td
                  rowSpan={3}
                  style={{
                    border: "1px solid #000000",
                    padding: "6px",
                    textAlign: "center",
                    verticalAlign: "middle",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo-diskominfo-jabar.png"
                    alt="Logo Jawa Barat"
                    style={{ width: "0.75in", height: "auto", margin: "0 auto" }}
                  />
                </td>
                <td
                  rowSpan={3}
                  style={{
                    border: "1px solid #000000",
                    padding: "6px 8px",
                    textAlign: "center",
                    verticalAlign: "middle",
                    fontWeight: "bold",
                    fontSize: "10pt",
                    lineHeight: "1.3",
                    textTransform: "uppercase",
                  }}
                >
                  FORMULIR REKOMENDASI MINIMUM KEAMANAN APLIKASI SPBE BERBASIS WEB
                </td>
                <td style={{ border: "1px solid #000000", padding: "3px 6px", fontSize: "8pt", fontWeight: "bold" }}>
                  No. Dokumen
                </td>
                <td style={{ border: "1px solid #000000", padding: "3px 2px", fontSize: "8pt", textAlign: "center" }}>
                  :
                </td>
                <td style={{ border: "1px solid #000000", padding: "3px 6px", fontSize: "8pt" }}>
                  {formulir.no_dokumen || "FR-041/KOM.03.05/SANDIKAMI"}
                </td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000000", padding: "3px 6px", fontSize: "8pt", fontWeight: "bold" }}>
                  No. Revisi
                </td>
                <td style={{ border: "1px solid #000000", padding: "3px 2px", fontSize: "8pt", textAlign: "center" }}>
                  :
                </td>
                <td style={{ border: "1px solid #000000", padding: "3px 6px", fontSize: "8pt" }}>
                  {formulir.no_revisi || "0.0"}
                </td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000000", padding: "3px 6px", fontSize: "8pt", fontWeight: "bold" }}>
                  Tanggal Berlaku
                </td>
                <td style={{ border: "1px solid #000000", padding: "3px 2px", fontSize: "8pt", textAlign: "center" }}>
                  :
                </td>
                <td style={{ border: "1px solid #000000", padding: "3px 6px", fontSize: "8pt" }}>
                  {formulir.tanggal_berlaku || "14 Oktober 2022"}
                </td>
              </tr>
            </tbody>
          </table>

          {/* 2. TABEL IDENTITAS PENILAIAN (Table 0 pada Word) */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "14px",
              fontFamily: "Arial, Helvetica, sans-serif",
            }}
          >
            <colgroup>
              <col style={{ width: "22%" }} />
              <col style={{ width: "3%" }} />
              <col style={{ width: "75%" }} />
            </colgroup>
            <tbody>
              <tr>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt", fontWeight: "bold" }}>
                  Nama Instansi
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 2px", textAlign: "center", fontSize: "9pt" }}>
                  :
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt" }}>
                  {formulir.nama_instansi}
                </td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt", fontWeight: "bold" }}>
                  Nama Aplikasi
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 2px", textAlign: "center", fontSize: "9pt" }}>
                  :
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt", fontWeight: "bold" }}>
                  {formulir.nama_aplikasi}
                </td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt", fontWeight: "bold" }}>
                  PIC
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 2px", textAlign: "center", fontSize: "9pt" }}>
                  :
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt" }}>
                  {formulir.pic}
                </td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt", fontWeight: "bold" }}>
                  Jabatan
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 2px", textAlign: "center", fontSize: "9pt" }}>
                  :
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt" }}>
                  {formulir.jabatan || "-"}
                </td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt", fontWeight: "bold" }}>
                  Tanggal Penilaian
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 2px", textAlign: "center", fontSize: "9pt" }}>
                  :
                </td>
                <td style={{ border: "1px solid #000000", padding: "4px 8px", fontSize: "9pt" }}>
                  {formulir.tanggal_penilaian}
                </td>
              </tr>
            </tbody>
          </table>

          {/* 3. TABEL UTAMA 75 BUTIR REKOMENDASI (Table 1 pada Word) */}
          <table className="fr041-table">
            <colgroup>
              <col style={{ width: "6%" }} />
              <col style={{ width: "54%" }} />
              <col style={{ width: "16%" }} />
              <col style={{ width: "24%" }} />
            </colgroup>
            <thead>
              <tr>
                <th>No.</th>
                <th>Rekomendasi Minimum Keamanan</th>
                <th>Checklist Penerapan</th>
                <th>Evidence</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => {
                const catItems = formulir.checklists?.filter((it) => it.kategori_kode === cat.kode) || [];
                return (
                  <React.Fragment key={cat.kode}>
                    {/* Header Baris Kategori (A, B, C...) */}
                    <tr className="category-row">
                      <td style={{ textAlign: "center", fontWeight: "bold" }}>{cat.kode}</td>
                      <td colSpan={3} style={{ fontWeight: "bold" }}>
                        {cat.nama}
                      </td>
                    </tr>

                    {/* Rincian Butir Rekomendasi */}
                    {catItems.map((chk) => (
                      <tr key={`${chk.kategori_kode}-${chk.nomor_butir}`}>
                        <td style={{ textAlign: "center" }}>{chk.nomor_butir}</td>
                        <td style={{ textAlign: "justify" }}>
                          <RekomendasiText
                            text={chk.rekomendasi}
                            className="text-[8.5pt] leading-tight"
                            pointClassName="text-[8pt] space-y-0.5 mt-0.5 pl-1"
                          />
                        </td>
                        <td style={{ padding: "4px 8px", whiteSpace: "nowrap" }}>
                          {/* Format 3 baris: Done, Not Done, N/A persis seperti Word */}
                          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            <span style={{ fontWeight: chk.status === "Done" ? "bold" : "normal" }}>
                              {chk.status === "Done" ? "☑ Done" : "□ Done"}
                            </span>
                            <span style={{ fontWeight: chk.status === "Not Done" ? "bold" : "normal" }}>
                              {chk.status === "Not Done" ? "☑ Not Done" : "□ Not Done"}
                            </span>
                            <span style={{ fontWeight: chk.status === "N/A" ? "bold" : "normal" }}>
                              {chk.status === "N/A" ? "☑ N/A" : "□ N/A"}
                            </span>
                          </div>
                        </td>
                        <td style={{ fontSize: "8pt", fontStyle: chk.evidence ? "normal" : "italic" }}>
                          {chk.evidence || "-"}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </ServiceRouteGuard>
  );
}
