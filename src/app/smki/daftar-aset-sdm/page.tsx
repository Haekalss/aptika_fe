"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import AsetSdmDeleteModal from "@/components/smki/daftar-aset-sdm/Asetsdmdeleteconfirm";
import AsetSdmExportModal from "@/components/smki/daftar-aset-sdm/AsetSdmExportModal";
import AsetSdmDetailModal from "@/components/smki/daftar-aset-sdm/AsetSdmDetailModal";
import AsetSdmStatsCards from "@/components/smki/daftar-aset-sdm/AsetSdmStatsCards";
import AsetSdmFilterBar from "@/components/smki/daftar-aset-sdm/AsetSdmFilterBar";
import AsetSdmTable from "@/components/smki/daftar-aset-sdm/AsetSdmTable";
import { exportAsetSdm, AsetSdmExportOptions } from "@/services/smki/exportAsetSdm";
import { useAuthStore } from "@/store/useAuthStore";
import {
  AsetSdm,
  AsetSdmLookup,
  AsetSdmMeta,
  AsetSdmStats,
  deleteAsetSdm,
  getAsetSdmLookup,
  getDaftarAsetSdmAll,
} from "@/services/smki/daftarAsetSDM";

const getErrMsg = (err: any, fallback: string) =>
  err?.response?.data?.message || err?.message || fallback;

export default function AsetSdmPage() {
  const router = useRouter();
  const { bidang } = useAuthStore();

  const [items, setItems] = useState<AsetSdm[]>([]);
  const [stats, setStats] = useState<AsetSdmStats>({ total_aset: 0, total_jabatan: 0, total_unit: 0 });
  const [meta, setMeta] = useState<AsetSdmMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [lookup, setLookup] = useState<AsetSdmLookup>({ pangkat_golongan: [], jabatan: [], unit_kerja: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [pangkat, setPangkat] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [unit, setUnit] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [expanded, setExpanded] = useState<number | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<AsetSdm | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [detailTarget, setDetailTarget] = useState<AsetSdm | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const requestId = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const loadLookup = useCallback(async () => {
    try {
      setLookup(await getAsetSdmLookup({ scope: "all" }));
    } catch {
      /* opsi filter gagal dimuat: dropdown tetap kosong, tabel tetap berfungsi */
    }
  }, []);

  const load = useCallback(async () => {
    const myId = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const res = await getDaftarAsetSdmAll({
        search: debouncedSearch || undefined,
        pangkat_golongan: pangkat || undefined,
        jabatan: jabatan || undefined,
        unit_kerja_id: unit || undefined,
        page,
        per_page: perPage,
      });
      if (myId !== requestId.current) return;

      setItems(res.data);
      setStats(res.stats);
      setMeta(res.meta);

      if (res.data.length === 0 && page > 1 && res.meta.last_page < page) {
        setPage(Math.max(1, res.meta.last_page));
      }
    } catch (err: any) {
      if (myId !== requestId.current) return;
      setError(getErrMsg(err, "Gagal memuat daftar aset SDM."));
    } finally {
      if (myId === requestId.current) setLoading(false);
    }
  }, [debouncedSearch, pangkat, jabatan, unit, page, perPage]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    loadLookup();
  }, [loadLookup]);

  const hasFilter = !!(search || pangkat || jabatan || unit);
  const resetFilter = () => {
    setSearch("");
    setDebouncedSearch("");
    setPangkat("");
    setJabatan("");
    setUnit("");
    setPage(1);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAsetSdm(deleteTarget.id);
      toast.success("Data aset SDM berhasil dihapus.");
      if (expanded === deleteTarget.id) setExpanded(null);
      setDeleteTarget(null);
      await Promise.all([load(), loadLookup()]);
    } catch (err: any) {
      toast.error(getErrMsg(err, "Gagal menghapus data aset SDM."));
    } finally {
      setDeleting(false);
    }
  };

  const handleExecuteExport = async (options: AsetSdmExportOptions) => {
    setExportLoading(true);
    try {
      const total = await exportAsetSdm(
        options,
        {
          search: search.trim() || undefined,
          pangkat_golongan: pangkat || undefined,
          jabatan: jabatan || undefined,
          unit_kerja_id: unit || undefined,
        },
        bidang?.name
      );
      const formatLabel = { xlsx: "Excel", pdf: "PDF", docx: "Word" }[options.format];
      toast.success(`${total} data berhasil diekspor ke ${formatLabel}.`);
      setExportModalOpen(false);
    } catch (err: any) {
      toast.error(getErrMsg(err, "Gagal mengekspor data aset SDM."));
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex min-w-0 flex-col gap-5 pb-2 [&>*]:shrink-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <style>{`
          *:has(#aset-sdm-page) { scrollbar-width: none; -ms-overflow-style: none; }
          *:has(#aset-sdm-page)::-webkit-scrollbar { display: none; width: 0; height: 0; }
        `}</style>

        <AsetSdmStatsCards
          stats={stats}
          loading={loading}
          isEmpty={items.length === 0}
          bidangName={bidang?.name}
        />

        <AsetSdmFilterBar
          search={search}
          onSearchChange={setSearch}
          pangkat={pangkat}
          onPangkatChange={(v) => { setPangkat(v); setPage(1); }}
          jabatan={jabatan}
          onJabatanChange={(v) => { setJabatan(v); setPage(1); }}
          unit={unit}
          onUnitChange={(v) => { setUnit(v); setPage(1); }}
          lookup={lookup}
          hasFilter={hasFilter}
          onReset={resetFilter}
          exportLoading={exportLoading}
          onOpenExport={() => setExportModalOpen(true)}
          onCreate={() => router.push("/smki/daftar-aset-sdm/create")}
        />

        <AsetSdmTable
          rows={items}
          meta={meta}
          loading={loading}
          error={error}
          hasFilter={hasFilter}
          expanded={expanded}
          perPage={perPage}
          onToggleExpand={(id) => setExpanded(expanded === id ? null : id)}
          onViewDetail={setDetailTarget}
          onEdit={(id) => router.push(`/smki/daftar-aset-sdm/edit/${id}`)}
          onDelete={setDeleteTarget}
          onRetry={load}
          onResetFilter={resetFilter}
          onCreate={() => router.push("/smki/daftar-aset-sdm/create")}
          onPageChange={setPage}
          onPerPageChange={(n) => { setPerPage(n); setPage(1); }}
        />
      </div>

      <AsetSdmDeleteModal
        open={!!deleteTarget}
        nama={deleteTarget?.nama ?? ""}
        kode={deleteTarget?.kode_aset ?? ""}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <AsetSdmDetailModal
        open={!!detailTarget}
        item={detailTarget}
        onClose={() => setDetailTarget(null)}
      />

      <AsetSdmExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        onExport={handleExecuteExport}
        loading={exportLoading}
      />
    </ServiceRouteGuard>
  );
}
