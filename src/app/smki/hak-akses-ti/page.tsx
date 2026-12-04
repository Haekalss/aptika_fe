"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, RotateCcw, AlertCircle, X } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import { useAuthStore } from "@/store/useAuthStore";
import HakAksesTiExportModal from "@/components/smki/HakAksesTiExportModal";
import { HakAksesTiHeaderStats } from "@/components/smki/hak-akses-ti/HakAksesTiHeaderStats";
import { HakAksesTiTable } from "@/components/smki/hak-akses-ti/HakAksesTiTable";
import { HakAksesTiDeleteModal } from "@/components/smki/hak-akses-ti/HakAksesTiDeleteModal";
import {
  getHakAksesTiList,
  getHakAksesTiLookup,
  deleteHakAksesTi,
  HakAksesTiItem,
  HakAksesTiLookupData,
} from "@/services/api";

export default function HakAksesTiPage() {
  const router = useRouter();
  useAutoOpenCreateModal(() => router.push("/smki/hak-akses-ti/tambah"));
  const { bidang } = useAuthStore();

  const [items, setItems] = useState<HakAksesTiItem[]>([]);
  const [stats, setStats] = useState({
    total_permohonan: 0,
    permohonan_disetujui: 0,
    akses_permanen: 0,
    akses_sementara: 0,
    menunggu: 0,
  });
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [lookups, setLookups] = useState<HakAksesTiLookupData | null>(null);

  const [search, setSearch] = useState("");
  const [jenisFilter, setJenisFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [exportOpen, setExportOpen] = useState(false);
  const [exportMode, setExportMode] = useState<"all" | "single">("all");
  const [exportId, setExportId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HakAksesTiItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLookups = async () => {
    try {
      const res = await getHakAksesTiLookup();
      if (res?.success) setLookups(res.data);
    } catch (err) {
      console.error("Gagal memuat master hak akses", err);
    }
  };

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await getHakAksesTiList({
        search: search || undefined,
        jenis_permohonan: jenisFilter || undefined,
        status: statusFilter || undefined,
        page,
        per_page: 10,
      });
      if (res?.success) {
        setItems(res.data || []);
        if (res.stats) setStats(res.stats);
        if (res.meta) setMeta(res.meta);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal memuat daftar hak akses TI");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLookups();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchList(), 250);
    return () => clearTimeout(timer);
  }, [search, jenisFilter, statusFilter, page]);

  const resetFilter = () => {
    setSearch("");
    setJenisFilter("");
    setStatusFilter("");
    setPage(1);
  };

  const openExport = (mode: "all" | "single", id?: number) => {
    setExportMode(mode);
    setExportId(id ?? null);
    setExportOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteHakAksesTi((deleteTarget.id_hak_akses || deleteTarget.id)!);
      toast.success("Formulir hak akses berhasil dihapus.");
      setDeleteTarget(null);
      fetchList();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal menghapus data");
    } finally {
      setDeleting(false);
    }
  };

  const inputCls =
    "w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 dark:text-slate-200";

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-12">
        <HakAksesTiHeaderStats
          bidangName={bidang?.name}
          stats={stats}
          onOpenExport={() => openExport("all")}
          onCreateClick={() => router.push("/smki/hak-akses-ti/form")}
        />

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Cari nama pemohon, jabatan, atau unit kerja..."
              className="w-full pl-10 pr-9 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X size={14} />
              </button>
            )}
          </div>
          <select value={jenisFilter} onChange={(e) => { setJenisFilter(e.target.value); setPage(1); }} className={`${inputCls} lg:w-48`}>
            <option value="">Semua Jenis</option>
            {lookups?.jenis_permohonans?.map((j) => (
              <option key={j.id_jenis_permohonan} value={j.id_jenis_permohonan}>{j.nama_jenis}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`${inputCls} lg:w-44`}>
            <option value="">Semua Status</option>
            {(lookups?.status_permohonan || ["Menunggu", "Diproses", "Disetujui", "Ditolak"]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button onClick={resetFilter} className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 transition-all" title="Reset Filter">
            <RotateCcw size={14} />
          </button>
        </div>

        <HakAksesTiTable
          items={items}
          loading={loading}
          meta={meta}
          onPageChange={setPage}
          onResetFilter={resetFilter}
          onViewDetail={(id) => router.push(`/smki/hak-akses-ti/detail/${id}`)}
          onExportSingle={(id) => openExport("single", id)}
          onEdit={(id) => router.push(`/smki/hak-akses-ti/edit/${id}`)}
          onDelete={setDeleteTarget}
        />

        <div className="rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center flex-shrink-0">
            <AlertCircle size={18} className="text-amber-600" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-white">Kebijakan Kontrol Akses (ISO 27001)</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Setiap pemohon hak akses TI wajib melalui tahap verifikasi oleh pemilik aset (System Owner) dan Manajer Keamanan Informasi. Akses yang tidak digunakan selama 90 hari akan dinonaktifkan secara otomatis sesuai standar kepatuhan SMKI.
            </p>
          </div>
          <button className="text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline whitespace-nowrap">Baca Selengkapnya</button>
        </div>
      </div>

      <HakAksesTiExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        mode={exportMode}
        singleId={exportId}
        filters={{ search, status: statusFilter, jenis_permohonan: jenisFilter }}
      />

      <HakAksesTiDeleteModal
        deleteTarget={deleteTarget}
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </ServiceRouteGuard>
  );
}
