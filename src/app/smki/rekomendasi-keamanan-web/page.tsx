"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Plus,
  Search,
  Trash2,
  Eye,
  Edit,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Globe,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Info,
} from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import ConfirmModal from "@/components/ui/ConfirmModal";
import {
  getRekomendasiKeamananWebList,
  deleteRekomendasiKeamananWeb,
  RekomendasiKeamananWebItem,
} from "@/services/smki/rekomendasiKeamananWebService";

export default function RekomendasiKeamananWebPage() {
  const router = useRouter();

  const [items, setItems] = useState<RekomendasiKeamananWebItem[]>([]);
  const [stats, setStats] = useState({
    total_evaluasi: 0,
    avg_compliance: 0,
    total_done: 0,
    total_not_done: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  // Modal Delete
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<RekomendasiKeamananWebItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Modal Bantuan/Info
  const [showInfoModal, setShowInfoModal] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getRekomendasiKeamananWebList({
        search,
        page,
        per_page: 10,
      });
      if (res.status === "success") {
        setItems(res.data);
        setMeta(res.meta);
        setStats(res.stats);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal memuat data evaluasi keamanan web");
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await deleteRekomendasiKeamananWeb(itemToDelete.id);
      toast.success("Data evaluasi keamanan web berhasil dihapus");
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal menghapus data");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-16 max-w-7xl mx-auto p-4 sm:p-6">
        {/* 1. Hero Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] rounded-2xl p-6 sm:p-8 text-white shadow-lg">
          <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
          <div className="absolute right-36 -top-12 w-48 h-48 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-400/30 text-emerald-200 text-xs font-semibold mb-3">
                <Globe size={13} className="text-emerald-300" />
                <span>FR-041-SMKI • Lingkup Web SPBE</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                Rekomendasi Minimum Keamanan Web
              </h1>
              <p className="text-sm text-emerald-100 leading-relaxed">
                Instrumen resmi penilaian kepatuhan keamanan aplikasi SPBE berbasis web (75 butir rekomendasi Kategori A s/d M) berstandar ISO/IEC 27001.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowInfoModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold backdrop-blur-md transition-all cursor-pointer"
              >
                <Info size={16} />
                <span>Info FR-041</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2. KPI Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Evaluasi</p>
                <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">
                  {stats.total_evaluasi}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600">
                <Globe size={24} />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">Aplikasi SPBE telah dievaluasi</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rata-rata Kepatuhan</p>
                <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                  {stats.avg_compliance}%
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-600">
                <ShieldCheck size={24} />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">Skor rata-rata capaian Done</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Poin Terpenuhi</p>
                <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">
                  {stats.total_done}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600">
                <CheckCircle2 size={24} />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">Butir checklist status Done</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Poin Belum Selesai</p>
                <h3 className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                  {stats.total_not_done}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600">
                <XCircle size={24} />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">Butir checklist status Not Done</p>
          </div>
        </div>

        {/* 3. Action Header Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-white">
                Daftar Evaluasi Keamanan Web
              </h2>
              <p className="text-xs text-slate-500">
                Data rekaman formulir asesmen keamanan aplikasi SPBE berbasis web
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/smki/rekomendasi-keamanan-web/input")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <Plus size={16} />
              <span>Tambah Evaluasi Baru</span>
            </button>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari berdasarkan nama aplikasi, instansi, atau PIC..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </form>

          {/* Tabel Data */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 size={32} className="animate-spin text-emerald-600" />
              <p className="text-xs font-medium">Memuat data evaluasi...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-16 h-16 mx-auto bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
                <Globe size={32} />
              </div>
              <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">
                Belum ada data evaluasi yang tersedia.
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Silakan klik tombol &quot;+ Tambah Evaluasi Baru&quot; untuk mengisi instrumen FR-041.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/75 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                    <th className="py-3 px-4 w-12 text-center">No</th>
                    <th className="py-3 px-4">Nama Aplikasi SPBE</th>
                    <th className="py-3 px-4">Instansi / OPD</th>
                    <th className="py-3 px-4">PIC &amp; Jabatan</th>
                    <th className="py-3 px-4 text-center">Tgl Penilaian</th>
                    <th className="py-3 px-4 text-center">Capaian (Done/Total)</th>
                    <th className="py-3 px-4 text-center">Skor Kepatuhan</th>
                    <th className="py-3 px-4 text-center w-28">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((item, idx) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-500">
                        {(meta.current_page - 1) * meta.per_page + idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-white">
                        {item.nama_aplikasi}
                        <div className="text-[10px] font-normal text-slate-400 font-mono">
                          {item.no_dokumen}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {item.nama_instansi}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-700 dark:text-slate-200">{item.pic}</div>
                        <div className="text-[10px] text-slate-400">{item.jabatan || "-"}</div>
                      </td>
                      <td className="py-3.5 px-4 text-center text-slate-600 dark:text-slate-300 font-mono">
                        {item.tanggal_penilaian}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {item.total_done} / {item.total_done + item.total_not_done + item.total_na} Poin
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">
                          {item.compliance_score}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Tombol Lihat Detail */}
                          <button
                            type="button"
                            onClick={() => router.push(`/smki/rekomendasi-keamanan-web/${item.id}`)}
                            title="Lihat Detail Evaluasi"
                            className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye size={15} />
                          </button>
                          {/* Tombol Edit */}
                          <button
                            type="button"
                            onClick={() => router.push(`/smki/rekomendasi-keamanan-web/edit/${item.id}`)}
                            title="Edit Evaluasi"
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit size={15} />
                          </button>
                          {/* Tombol Hapus */}
                          <button
                            type="button"
                            onClick={() => {
                              setItemToDelete(item);
                              setIsDeleteModalOpen(true);
                            }}
                            title="Hapus Data"
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {meta.total > meta.per_page && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              <div>
                Halaman {meta.current_page} dari {meta.last_page} ({meta.total} Total Evaluasi)
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={meta.current_page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  disabled={meta.current_page >= meta.last_page}
                  onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Info FR-041 */}
        {showInfoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center gap-3 text-emerald-600">
                <Globe size={24} />
                <h3 className="text-base font-bold text-slate-800 dark:text-white">
                  Tentang Formulir FR-041
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong>FR-041 (Formulir Rekomendasi Minimum Keamanan Aplikasi SPBE berbasis Web)</strong> adalah instrumen standar tata kelola SMKI ISO/IEC 27001 di lingkungan Pemerintah Provinsi Jawa Barat.
              </p>
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                <div className="font-semibold text-slate-700 dark:text-slate-200">13 Kategori Pengecekan (75 Butir):</div>
                <ul className="grid grid-cols-2 gap-1 text-[11px] text-slate-600 dark:text-slate-400">
                  <li>• A. Autentikasi (7)</li>
                  <li>• B. Manajemen Sesi (7)</li>
                  <li>• C. Kontrol Akses (4)</li>
                  <li>• D. Validasi Input (8)</li>
                  <li>• E. Kriptografi (4)</li>
                  <li>• F. Log &amp; Error (7)</li>
                  <li>• G. Proteksi Data (7)</li>
                  <li>• H. Komunikasi (4)</li>
                  <li>• I. Kode Berbahaya (5)</li>
                  <li>• J. Logika Bisnis (5)</li>
                  <li>• K. File (5)</li>
                  <li>• L. API &amp; Web Service (7)</li>
                  <li className="col-span-2">• M. Keamanan Konfigurasi (5)</li>
                </ul>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowInfoModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-white hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Konfirmasi Hapus */}
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Hapus Rekaman Evaluasi Keamanan Web?"
          message={`Apakah Anda yakin ingin menghapus hasil evaluasi aplikasi "${itemToDelete?.nama_aplikasi}"? Data 75 butir checklist di dalamnya akan ikut terhapus.`}
          confirmText="Ya, Hapus"
          cancelText="Batal"
          isDanger
          loading={deleting}
        />
      </div>
    </ServiceRouteGuard>
  );
}
