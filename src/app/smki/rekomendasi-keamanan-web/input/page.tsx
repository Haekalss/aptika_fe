"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Loader2,
  FileText,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ShieldCheck,
  Globe,
} from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import RekomendasiText from "@/components/smki/RekomendasiText";
import {
  getTemplateChecklists,
  createRekomendasiKeamananWeb,
  ChecklistItem,
} from "@/services/smki/rekomendasiKeamananWebService";

export default function InputRekomendasiKeamananWebPage() {
  const router = useRouter();

  // Kop Dokumen Resmi (Sesuai Format FR-041)
  const [noDokumen, setNoDokumen] = useState("FR-041/KOM.03.05/SANDIKAMI");
  const [noRevisi, setNoRevisi] = useState("0.0");
  const [tanggalBerlaku, setTanggalBerlaku] = useState("2022-10-14");

  // Identitas Penilaian
  const [namaInstansi, setNamaInstansi] = useState("");
  const [namaAplikasi, setNamaAplikasi] = useState("");
  const [pic, setPic] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [tanggalPenilaian, setTanggalPenilaian] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Checklists State
  const [checklists, setChecklists] = useState<ChecklistItem[]>([]);
  const [loadingTemplate, setLoadingTemplate] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeCategory, setActiveCategory] = useState("A");

  // Load 75 Master Checklist Poin
  useEffect(() => {
    const fetchTemplate = async () => {
      setLoadingTemplate(true);
      try {
        const res = await getTemplateChecklists();
        if (res.status === "success") {
          // Inisialisasi status kosong agar user/admin yang memilih secara eksplisit
          const formatted: ChecklistItem[] = res.data.map((item) => ({
            ...item,
            status:
              item.status === "Done" ||
              item.status === "Not Done" ||
              item.status === "N/A"
                ? item.status
                : "",
            evidence: item.evidence || "",
          }));
          setChecklists(formatted);
        }
      } catch (err: any) {
        toast.error("Gagal memuat template 75 instrumen checklist");
      } finally {
        setLoadingTemplate(false);
      }
    };

    fetchTemplate();
  }, []);

  // Daftar Kategori Unik A s/d M
  const categories = useMemo(() => {
    const map = new Map<string, string>();
    checklists.forEach((item) => {
      if (!map.has(item.kategori_kode)) {
        map.set(item.kategori_kode, item.kategori_nama);
      }
    });
    return Array.from(map.entries()).map(([kode, nama]) => ({ kode, nama }));
  }, [checklists]);

  // Statistik Dinamis saat pengisian
  const stats = useMemo(() => {
    let done = 0;
    let notDone = 0;
    let na = 0;
    checklists.forEach((c) => {
      if (c.status === "Done") done++;
      else if (c.status === "Not Done") notDone++;
      else if (c.status === "N/A") na++;
    });
    const totalFilled = done + notDone + na;
    const denom = done + notDone;
    const score = denom > 0 ? ((done / denom) * 100).toFixed(1) : "0.0";
    return { done, notDone, na, totalFilled, score };
  }, [checklists]);

  // Update Status per butir
  const handleStatusChange = (
    catCode: string,
    noButir: number,
    newStatus: "Done" | "Not Done" | "N/A"
  ) => {
    setChecklists((prev) =>
      prev.map((item) =>
        item.kategori_kode === catCode && item.nomor_butir === noButir
          ? { ...item, status: newStatus }
          : item
      )
    );
  };

  // Update Evidence per butir
  const handleEvidenceChange = (
    catCode: string,
    noButir: number,
    evidenceText: string
  ) => {
    setChecklists((prev) =>
      prev.map((item) =>
        item.kategori_kode === catCode && item.nomor_butir === noButir
          ? { ...item, evidence: evidenceText }
          : item
      )
    );
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!namaInstansi.trim() || !namaAplikasi.trim() || !pic.trim()) {
      toast.error("Mohon lengkapi Nama Instansi, Nama Aplikasi, dan PIC!");
      return;
    }

    // Cek apakah ada butir rekomendasi yang belum dipilih statusnya
    const unselected = checklists.filter((c) => !c.status);
    if (unselected.length > 0) {
      toast.error(`Masih ada ${unselected.length} butir rekomendasi yang belum dipilih statusnya (Done/Not Done/N/A)!`);
      // Buka kategori pertama yang belum lengkap agar user mudah mengisinya
      if (unselected[0]?.kategori_kode) {
        setActiveCategory(unselected[0].kategori_kode);
      }
      return;
    }

    setSubmitting(true);
    try {
      await createRekomendasiKeamananWeb({
        no_dokumen: noDokumen,
        no_revisi: noRevisi,
        tanggal_berlaku: tanggalBerlaku,
        nama_instansi: namaInstansi,
        nama_aplikasi: namaAplikasi,
        pic,
        jabatan,
        tanggal_penilaian: tanggalPenilaian,
        checklists,
      });

      toast.success("Evaluasi Keamanan Web FR-041 berhasil disimpan!");
      router.push("/smki/rekomendasi-keamanan-web");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Gagal menyimpan formulir evaluasi");
    } finally {
      setSubmitting(false);
    }
  };

  // Filter checklist per kategori aktif
  const currentCategoryItems = useMemo(() => {
    return checklists.filter((item) => item.kategori_kode === activeCategory);
  }, [checklists, activeCategory]);

  // Index kategori aktif saat ini
  const currentCategoryIndex = useMemo(() => {
    return categories.findIndex((c) => c.kode === activeCategory);
  }, [categories, activeCategory]);

  // Handler berpindah ke tab sebelumnya atau selanjutnya
  const handleNavCategory = (direction: "prev" | "next") => {
    const targetIdx = direction === "next" ? currentCategoryIndex + 1 : currentCategoryIndex - 1;
    if (targetIdx >= 0 && targetIdx < categories.length) {
      setActiveCategory(categories[targetIdx].kode);
      // Scroll halus ke awal card instrumen
      const targetElem = document.getElementById("instrumen-card");
      if (targetElem) {
        targetElem.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-20 max-w-6xl mx-auto p-4 sm:p-6">
        {/* Header Navigasi */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push("/smki/rekomendasi-keamanan-web")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Kembali ke Daftar Evaluasi</span>
          </button>
          <div className="text-xs text-slate-400 font-mono">
            Formulir FR-041-SMKI Web
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Card 1: Header Formulir FR-041 & Kop Dokumen */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                <FileText size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800 dark:text-white">
                  Identitas Aplikasi &amp; Kop Dokumen Resmi
                </h2>
                <p className="text-xs text-slate-500">
                  Kop surat tata naskah dinas FR-041 dan data utama instansi/aplikasi web
                </p>
              </div>
            </div>

            {/* Bagian Kop Dokumen (Sesuai Format Standar FR-041) */}
            <div className="p-4 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                Kop Standarisasi Dokumen FR-041
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    No. Dokumen
                  </label>
                  <input
                    type="text"
                    value={noDokumen}
                    onChange={(e) => setNoDokumen(e.target.value)}
                    placeholder="Contoh: FR-041/KOM.03.05/SANDIKAMI"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    No. Revisi
                  </label>
                  <input
                    type="text"
                    value={noRevisi}
                    onChange={(e) => setNoRevisi(e.target.value)}
                    placeholder="Contoh: 0.0"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Tanggal Berlaku
                  </label>
                  <input
                    type="date"
                    value={tanggalBerlaku}
                    onChange={(e) => setTanggalBerlaku(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Bagian Metadata Instansi & Aplikasi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Nama Instansi / OPD <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Dinas Komunikasi dan Informatika"
                  value={namaInstansi}
                  onChange={(e) => setNamaInstansi(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Nama Aplikasi SPBE (Web) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Portal Layanan Jabar Digital"
                  value={namaAplikasi}
                  onChange={(e) => setNamaAplikasi(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  PIC / Penilai <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nama lengkap penilai"
                  value={pic}
                  onChange={(e) => setPic(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Jabatan PIC
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pranata Komputer Ahli / Pengembang Web"
                  value={jabatan}
                  onChange={(e) => setJabatan(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Tanggal Penilaian <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={tanggalPenilaian}
                  onChange={(e) => setTanggalPenilaian(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Bar Ringkasan Skor Live */}
          <div className="bg-gradient-to-r from-emerald-900 to-teal-900 rounded-2xl p-4 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-emerald-300" size={28} />
              <div>
                <div className="text-xs text-emerald-200 font-semibold uppercase">Estimasi Kepatuhan Keamanan Web</div>
                <div className="text-xl font-black">{stats.score}% Capaian Selesai</div>
                <div className="text-[11px] text-emerald-200/80 mt-0.5">
                  Terisi: <strong>{stats.totalFilled}</strong> dari <strong>{checklists.length}</strong> butir instrumen
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 px-3 py-1.5 rounded-xl border border-emerald-400/30">
                <CheckCircle2 size={14} className="text-emerald-300" />
                <span>Done: <strong>{stats.done}</strong></span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-rose-500/20 px-3 py-1.5 rounded-xl border border-rose-400/30">
                <XCircle size={14} className="text-rose-300" />
                <span>Not Done: <strong>{stats.notDone}</strong></span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-slate-500/20 px-3 py-1.5 rounded-xl border border-slate-400/30">
                <HelpCircle size={14} className="text-slate-300" />
                <span>N/A: <strong>{stats.na}</strong></span>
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

          {/* Card 2: Daftar Instrumen Checklist Kategori Aktif */}
          <div id="instrumen-card" className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <span>Kategori {activeCategory}:</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {categories.find((c) => c.kode === activeCategory)?.nama}
                </span>
                <span className="text-xs font-normal text-slate-400">
                  ({currentCategoryItems.length} butir instrumen)
                </span>
              </h3>

              {/* Progress Tab */}
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">
                Kategori {currentCategoryIndex + 1} dari {categories.length}
              </span>
            </div>

            {loadingTemplate ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
                <Loader2 size={24} className="animate-spin text-emerald-600" />
                <span className="text-xs">Memuat instrumen checklist...</span>
              </div>
            ) : (
              <div className="space-y-4">
                {currentCategoryItems.map((item) => (
                  <div
                    key={`${item.kategori_kode}-${item.nomor_butir}`}
                    className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3"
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

                      {/* Status Selector Pills */}
                      <div className="flex items-center gap-1.5 flex-shrink-0 self-end sm:self-start">
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(item.kategori_kode, item.nomor_butir, "Done")
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            item.status === "Done"
                              ? "bg-emerald-600 text-white shadow-sm"
                              : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-emerald-50"
                          }`}
                        >
                          Done
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(item.kategori_kode, item.nomor_butir, "Not Done")
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            item.status === "Not Done"
                              ? "bg-rose-600 text-white shadow-sm"
                              : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-rose-50"
                          }`}
                        >
                          Not Done
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(item.kategori_kode, item.nomor_butir, "N/A")
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            item.status === "N/A"
                              ? "bg-slate-600 text-white shadow-sm"
                              : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          N/A
                        </button>
                      </div>
                    </div>

                    {/* Evidence Input */}
                    <div className="pt-2 border-t border-slate-200/50 dark:border-slate-700/50">
                      <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                        Evidence / Catatan Penerapan
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Menggunakan Bcrypt hashing dengan salt dinamis..."
                        value={item.evidence || ""}
                        onChange={(e) =>
                          handleEvidenceChange(
                            item.kategori_kode,
                            item.nomor_butir,
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tombol Navigasi Bawah Tab (Sebelumnya / Selanjutnya) */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleNavCategory("prev")}
                disabled={currentCategoryIndex <= 0}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1.5"
              >
                ← Kategori Sebelumnya ({categories[currentCategoryIndex - 1]?.kode || ""})
              </button>

              <button
                type="button"
                onClick={() => handleNavCategory("next")}
                disabled={currentCategoryIndex >= categories.length - 1}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                Kategori Selanjutnya ({categories[currentCategoryIndex + 1]?.kode || ""}) →
              </button>
            </div>
          </div>

          {/* Action Button Simpan */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => router.push("/smki/rekomendasi-keamanan-web")}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 disabled:opacity-50 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Menyimpan Evaluasi...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Simpan Rekaman Evaluasi</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </ServiceRouteGuard>
  );
}

