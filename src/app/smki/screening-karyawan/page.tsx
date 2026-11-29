"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Plus, FileDown } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import {
  getScreeningKaryawanList,
  getScreeningKaryawanLookup,
  deleteScreeningKaryawan,
  ScreeningKaryawanItem,
  ScreeningKaryawanStats,
  ScreeningKaryawanLookupData,
} from "@/services/api";
import { exportScreeningKaryawanToPdf } from "@/utils/smkiScreeningKaryawanPdf";
import ScreeningKpiCards from "@/components/smki/screening-karyawan/ScreeningKpiCards";
import ScreeningFilterBar from "@/components/smki/screening-karyawan/ScreeningFilterBar";
import ScreeningDataTable from "@/components/smki/screening-karyawan/ScreeningDataTable";
import ScreeningDeleteModal from "@/components/smki/screening-karyawan/ScreeningDeleteModal";

export default function ScreeningKaryawanListPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const [items, setItems] = useState<ScreeningKaryawanItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<ScreeningKaryawanStats>({
    total_screening: 24,
    total_karyawan: 18,
    tahun_periode: 2026,
    status_lengkap: 16,
    status_perlu_melengkapi: 8,
  });

  const [lookup, setLookup] = useState<ScreeningKaryawanLookupData>({
    jabatan: [],
    bidang: [],
    items: [],
    tahun_options: [2026, 2025, 2024],
    kesimpulan_options: ["Perlu melengkapi administrasi", "Administrasi Lengkap"],
  });

  const [search, setSearch] = useState<string>("");
  const [selectedTahun, setSelectedTahun] = useState<string>("ALL");
  const [selectedBidang, setSelectedBidang] = useState<string>("ALL");
  const [selectedKesimpulan, setSelectedKesimpulan] = useState<string>("ALL");

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage] = useState<number>(5);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [itemToDelete, setItemToDelete] = useState<ScreeningKaryawanItem | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  useEffect(() => {
    async function fetchLookup() {
      try {
        const res = await getScreeningKaryawanLookup();
        if (res?.data) setLookup(res.data);
      } catch (err) {
        console.error("Gagal memuat opsi lookup:", err);
      }
    }
    fetchLookup();
  }, []);

  const fetchList = async (page = 1) => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, per_page: perPage };
      if (search.trim()) params.search = search.trim();
      if (selectedTahun !== "ALL") params.tahun = selectedTahun;
      if (selectedBidang !== "ALL") params.id_bidang = selectedBidang;
      if (selectedKesimpulan !== "ALL") params.kesimpulan = selectedKesimpulan;

      const res = await getScreeningKaryawanList(params);
      if (res?.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) {
          setCurrentPage(res.meta.current_page || 1);
          setTotalPages(res.meta.last_page || 1);
          setTotalCount(res.meta.total || 0);
        }
      }
    } catch (err: any) {
      console.error("Gagal memuat daftar screening:", err);
      toast.error(err?.response?.data?.message || "Gagal memuat data screening");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList(currentPage);
  }, [currentPage, selectedTahun, selectedBidang, selectedKesimpulan]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchList(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleResetFilter = () => {
    setSearch("");
    setSelectedTahun("ALL");
    setSelectedBidang("ALL");
    setSelectedKesimpulan("ALL");
    setCurrentPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      const res = await deleteScreeningKaryawan(itemToDelete.id_screening);
      toast.success(res?.message || "Data screening berhasil dihapus");
      setDeleteModalOpen(false);
      setItemToDelete(null);
      fetchList(currentPage);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal menghapus data");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportSelected = async (item: ScreeningKaryawanItem) => {
    try {
      toast.loading("Menyiapkan dokumen PDF...", { id: "pdf-export" });
      await exportScreeningKaryawanToPdf(item);
      toast.success("Dokumen Berita Acara berhasil diunduh!", { id: "pdf-export" });
    } catch {
      toast.error("Gagal mengekspor PDF", { id: "pdf-export" });
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-12 text-slate-800 dark:text-slate-100">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-8 text-white shadow-md">
          <div className="absolute right-0 bottom-0 w-80 h-full bg-emerald-400/15 rounded-tl-[120px] pointer-events-none" />
          <div className="absolute right-24 -top-8 w-44 h-44 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />
          <div className="relative z-10 flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center flex-shrink-0 text-emerald-200">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-1.5">
                Selamat Datang, {user?.name || "Admin"}!
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-3xl">
                Kelola data, proses screening karyawan outsourcing dengan mudah dan cepat melalui dashboard terintegrasi.
              </p>
            </div>
          </div>
        </div>

        <ScreeningKpiCards stats={stats} />

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Daftar Screening Karyawan Outsourcing
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Kelola data berita acara screening karyawan outsourcing.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleExportSelected(items[0])}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-emerald-600/30 text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                >
                  <FileDown size={15} />
                  <span>Export</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => router.push("/smki/screening-karyawan/tambah")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#064e3b] hover:bg-[#047857] shadow-sm transition-colors"
              >
                <Plus size={16} />
                <span>Tambah Screening</span>
              </button>
            </div>
          </div>

          <ScreeningFilterBar
            search={search}
            onSearchChange={setSearch}
            selectedTahun={selectedTahun}
            onTahunChange={(val) => {
              setSelectedTahun(val);
              setCurrentPage(1);
            }}
            selectedBidang={selectedBidang}
            onBidangChange={(val) => {
              setSelectedBidang(val);
              setCurrentPage(1);
            }}
            selectedKesimpulan={selectedKesimpulan}
            onKesimpulanChange={(val) => {
              setSelectedKesimpulan(val);
              setCurrentPage(1);
            }}
            lookup={lookup}
            onReset={handleResetFilter}
          />

          <ScreeningDataTable
            items={items}
            loading={loading}
            currentPage={currentPage}
            perPage={perPage}
            totalPages={totalPages}
            totalCount={totalCount}
            onPageChange={setCurrentPage}
            onView={(id) => router.push(`/smki/screening-karyawan/${id}`)}
            onEdit={(id) => router.push(`/smki/screening-karyawan/${id}/edit`)}
            onDelete={(item) => {
              setItemToDelete(item);
              setDeleteModalOpen(true);
            }}
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-800">
          <span>© 2026 SISTEM SCREENING KARYAWAN OUTSOURCING</span>
          <div className="flex items-center gap-4 mt-1 sm:mt-0">
            <span className="hover:underline cursor-pointer">Privacy Policy</span>
            <span className="hover:underline cursor-pointer">Terms of Service</span>
          </div>
        </div>

        <ScreeningDeleteModal
          item={deleteModalOpen ? itemToDelete : null}
          isDeleting={isDeleting}
          onCancel={() => {
            setDeleteModalOpen(false);
            setItemToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </ServiceRouteGuard>
  );
}
