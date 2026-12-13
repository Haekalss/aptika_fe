"use client";

import React, { useEffect } from "react";
import { PenyediaTable } from "@/components/smki/daftar-penyedia/PenyediaTable";
import { PenyediaToolbar } from "@/components/smki/daftar-penyedia/PenyediaToolbar";
import { PenyediaHeader } from "@/components/smki/daftar-penyedia/PenyediaHeader";
import { useDaftarPenyedia } from "@/components/smki/daftar-penyedia/useDaftarPenyedia";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import ConfirmModal from "@/components/ui/ConfirmModal";
import PenyediaFormModal from "@/components/smki/PenyediaFormModal";
import PenyediaDetailModal from "@/components/smki/PenyediaDetailModal";
import PenyediaExportModal from "@/components/smki/PenyediaExportModal";

export default function DaftarPenyediaPage() {
  const { bidang } = useAuthStore();
  const dp = useDaftarPenyedia();
  useAutoOpenCreateModal(() => dp.setIsFormOpen(true));

  // Live-refresh setelah data dibuat lewat mini form NavBot.
  useEffect(() => {
    const handleNavBotCreated = (e: Event) => {
      const detail = (e as CustomEvent<{ path?: string }>).detail;
      if (detail?.path === "/smki/daftar-penyedia") {
        dp.refreshData();
      }
    };
    window.addEventListener("navbot:data-created", handleNavBotCreated);
    return () => window.removeEventListener("navbot:data-created", handleNavBotCreated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const beritaAcaraBadge = (status: string) => {
    const ok = status === "Tersedia";
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold border ${ok ? "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300" : "bg-red-50 text-red-600 border-red-200/80 dark:bg-red-950/50 dark:text-red-300"}`}>
        {status}
      </span>
    );
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-12">
        <PenyediaHeader bidangName={bidang?.name} stats={dp.stats} />

        <PenyediaToolbar
          search={dp.search}
          ruangLingkupId={dp.ruangLingkupId}
          beritaAcara={dp.beritaAcara}
          selectedCount={dp.selectedIds.length}
          ruangLingkupOptions={dp.lookup.ruang_lingkup}
          onSearchChange={(val) => { dp.setSearch(val); dp.setPage(1); }}
          onRuangLingkupChange={(val) => { dp.setRuangLingkupId(val); dp.setPage(1); }}
          onBeritaAcaraChange={(val) => { dp.setBeritaAcara(val); dp.setPage(1); }}
          onResetFilter={dp.handleResetFilter}
          onOpenExport={() => dp.setIsExportOpen(true)}
          onCreate={dp.handleCreate}
        />

        <PenyediaTable
          items={dp.items}
          loading={dp.loading}
          meta={dp.meta}
          selectedIds={dp.selectedIds}
          allPageSelected={dp.allPageSelected}
          somePageSelected={dp.somePageSelected}
          onToggleSelectPage={dp.toggleSelectPage}
          onToggleSelect={dp.toggleSelect}
          onClearSelection={() => dp.setSelectedIds([])}
          onViewDetail={dp.handleViewDetail}
          onEdit={dp.handleEdit}
          onDeletePrompt={dp.handleDeletePrompt}
          onPageChange={dp.setPage}
          beritaAcaraBadge={beritaAcaraBadge}
        />
      </div>

      <PenyediaFormModal
        isOpen={dp.isFormOpen}
        onClose={() => dp.setIsFormOpen(false)}
        onSave={dp.handleSaveForm}
        initialData={dp.selectedItem}
        lookup={dp.lookup}
      />

      <PenyediaDetailModal isOpen={dp.isDetailOpen} onClose={() => dp.setIsDetailOpen(false)} data={dp.detailItem} />

      <PenyediaExportModal
        isOpen={dp.isExportOpen}
        onClose={() => dp.setIsExportOpen(false)}
        onExport={dp.handleDoExport}
        loading={dp.exporting}
        selectedCount={dp.selectedIds.length}
        noDokumen={dp.exportNoDokumen}
        setNoDokumen={dp.setExportNoDokumen}
        noRevisi={dp.exportNoRevisi}
        setNoRevisi={dp.setExportNoRevisi}
        tanggalBerlaku={dp.exportTanggalBerlaku}
        setTanggalBerlaku={dp.setExportTanggalBerlaku}
        periode={dp.exportPeriode}
        setPeriode={dp.setExportPeriode}
      />

      <ConfirmModal
        isOpen={dp.isDeleteOpen}
        onClose={() => dp.setIsDeleteOpen(false)}
        onConfirm={dp.handleConfirmDelete}
        loading={dp.deleteLoading}
        title="Konfirmasi Hapus Data"
        message={`Apakah Anda yakin ingin menghapus data penyedia "${dp.itemToDelete?.nama_perusahaan}"? Tindakan ini tidak dapat dibatalkan dan semua data terkait akan hilang dari sistem.`}
      />
    </ServiceRouteGuard>
  );
}
