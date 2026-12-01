"use client";

import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Plus, Search, FileSpreadsheet, Grid } from "lucide-react";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  SmkiFr002RisikoItem,
  SmkiFr002Metrics,
  SmkiFr002HeaderData,
  SmkiFr002LookupResponse,
  getSmkiRiskRegisterList,
  getSmkiRiskRegisterLookup,
  deleteSmkiRiskRegister,
} from "@/services/api";
import RiskRegisterModal from "@/components/smki/risk-register/RiskRegisterModal";
import RiskMatrixModal from "@/components/smki/risk-register/RiskMatrixModal";
import HeaderExportModal from "@/components/smki/risk-register/HeaderExportModal";
import RiskRegisterMetrics from "@/components/smki/risk-register/RiskRegisterMetrics";
import RiskRegisterTable from "@/components/smki/risk-register/RiskRegisterTable";
import RiskDeleteModal from "@/components/smki/risk-register/RiskDeleteModal";
import RiskRegisterHero from "@/components/smki/risk-register/RiskRegisterHero";
import { useAuthStore } from "@/store/useAuthStore";
import toast from "react-hot-toast";

const emptyMetrics: SmkiFr002Metrics = {
  total_risiko: 0,
  risiko_tinggi_ekstrim: 0,
  risiko_dapat_diterima: 0,
  data_dihapus: 0,
  count_per_kategori: {},
};

export default function RiskRegisterPage() {
  return (
    <ServiceRouteGuard requiredService="SMKI">
      <RiskRegister />
    </ServiceRouteGuard>
  );
}

function RiskRegister() {
  // Filter tabs: ALL, A, B, C, D, E
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  const lookupKey = ["fr002", userId, "lookup"] as const;
  const listKey = ["fr002", userId, "list"] as const;
  const lookup = useQuery({
    queryKey: lookupKey,
    queryFn: getSmkiRiskRegisterLookup,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const list = useQuery({
    queryKey: [...listKey, activeTab, search],
    queryFn: ({ signal }) => getSmkiRiskRegisterList({
      kategori: activeTab,
      search: search || undefined,
    }, signal),
    retry: false,
  });
  const reference = lookup.data?.data;
  const headerData = reference ? reference.header ?? null : undefined;
  const items = list.data?.data ?? [];
  const metrics = list.data?.metrics ?? emptyMetrics;

  // Modals state
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  useAutoOpenCreateModal(() => setIsRiskModalOpen(true));
  const [editItem, setEditItem] = useState<SmkiFr002RisikoItem | null>(null);
  const [isMatrixOpen, setIsMatrixOpen] = useState(false);
  const [isHeaderOpen, setIsHeaderOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SmkiFr002RisikoItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const refreshList = () => {
    void queryClient.invalidateQueries({ queryKey: listKey });
  };

  const handleHeaderUpdated = (header: SmkiFr002HeaderData) => {
    queryClient.setQueryData<SmkiFr002LookupResponse>(lookupKey, (prev) =>
      prev && { ...prev, data: { ...prev.data, header } },
    );
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await deleteSmkiRiskRegister(deleteTarget.id, deleteTarget.lock_version);
      if (!res.success) throw new Error();
      toast.success("Data risiko berhasil dihapus (soft delete).");
      setDeleteTarget(null);
      refreshList();
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        toast.error("Data risiko sudah diubah. Periksa data terbaru sebelum menghapus.");
        setDeleteTarget(null);
        refreshList();
      } else {
        toast.error("Gagal menghapus data risiko.");
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 pb-12">
      <RiskRegisterHero onOpenHeader={() => setIsHeaderOpen(true)} />

      {lookup.isError && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          <span>Gagal memuat referensi Risk Register.</span>
          <button type="button" className="font-semibold underline" onClick={() => void lookup.refetch()}>Coba lagi</button>
        </div>
      )}

      <RiskRegisterMetrics metrics={metrics} />

      {/* Tab Categories A to E & Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        {/* Tab Button Pills */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          {[
            { id: "ALL", label: `Semua Kategori (${metrics.total_risiko})` },
            { id: "A", label: `A. Informasi (${metrics.count_per_kategori["A"] || 0})` },
            { id: "B", label: `B. Software (${metrics.count_per_kategori["B"] || 0})` },
            { id: "C", label: `C. Hardware & Network (${metrics.count_per_kategori["C"] || 0})` },
            { id: "D", label: `D. Utility (${metrics.count_per_kategori["D"] || 0})` },
            { id: "E", label: `E. SDM & Pihak Ketiga (${metrics.count_per_kategori["E"] || 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? "bg-emerald-700 text-white shadow"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Action Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari aset, ancaman, kontrol ISO..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 pl-10 pr-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMatrixOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
            >
              <Grid className="h-4 w-4 text-emerald-600" />
              <span>Matriks Risiko (5&times;5)</span>
            </button>

            <button
              type="button"
              onClick={() => setIsHeaderOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              <span>Header & Ekspor (.xlsx/.pdf)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditItem(null);
                setIsRiskModalOpen(true);
              }}
              disabled={!reference}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2.5 text-xs font-bold shadow-sm transition disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Data Risiko</span>
            </button>
          </div>
        </div>
      </div>

      <RiskRegisterTable
        items={items}
        isPending={list.isPending}
        isError={list.isError}
        hasReference={!!reference}
        onRefetch={() => void list.refetch()}
        onOpenHeader={() => setIsHeaderOpen(true)}
        onEdit={(item) => {
          setEditItem(item);
          setIsRiskModalOpen(true);
        }}
        onDelete={setDeleteTarget}
      />

      {/* Modal Wizard Tambah/Edit Risiko */}
      {isRiskModalOpen && reference && (
        <RiskRegisterModal
          key={editItem?.id ?? "new"}
          onClose={() => {
            setIsRiskModalOpen(false);
            setEditItem(null);
          }}
          kategoris={reference.kategoris}
          annexes={reference.annexes}
          pegawais={reference.pegawais}
          editItem={editItem}
          onSuccess={refreshList}
        />
      )}

      {/* Modal Matriks Risiko 5x5 */}
      <RiskMatrixModal isOpen={isMatrixOpen} onClose={() => setIsMatrixOpen(false)} />

      {/* Modal Header & Ekspor */}
      {isHeaderOpen && (
        <HeaderExportModal
          key={headerData === undefined ? "loading" : "loaded"}
          onClose={() => setIsHeaderOpen(false)}
          headerData={headerData}
          pegawais={reference?.pegawais}
          onHeaderUpdated={handleHeaderUpdated}
        />
      )}

      {deleteTarget && (
        <RiskDeleteModal
          target={deleteTarget}
          deleting={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
