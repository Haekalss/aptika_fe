"use client";

import React, { useEffect } from "react";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import { SoftwareStandarExportModal } from "@/components/smki/software-standar/SoftwareStandarExportModal";
import { SoftwareStandarDeleteModal } from "@/components/smki/software-standar/SoftwareStandarDeleteModal";
import { SoftwareStandarFormModal } from "@/components/smki/software-standar/SoftwareStandarFormModal";
import { SoftwareStandarHeroAndStats } from "@/components/smki/software-standar/SoftwareStandarHeroAndStats";
import { SoftwareStandarToolbar } from "@/components/smki/software-standar/SoftwareStandarToolbar";
import { SoftwareStandarTable } from "@/components/smki/software-standar/SoftwareStandarTable";
import {
  useSoftwareStandar,
  buildGroups,
} from "@/components/smki/software-standar/useSoftwareStandar";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";

export default function SmkiSoftwareStandarPage() {
  const { bidang } = useAuthStore();
  const s = useSoftwareStandar();
  const groups = buildGroups(s.items);

  // Live-refresh setelah data dibuat lewat mini form NavBot.
  useEffect(() => {
    const handleNavBotCreated = (e: Event) => {
      const detail = (e as CustomEvent<{ path?: string }>).detail;
      if (detail?.path === "/smki/software-standar") {
        s.refreshData();
      }
    };
    window.addEventListener("navbot:data-created", handleNavBotCreated);
    return () => window.removeEventListener("navbot:data-created", handleNavBotCreated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-12">
        <SoftwareStandarHeroAndStats bidangName={bidang?.name} stats={s.stats} />

        <SoftwareStandarToolbar
          search={s.search}
          setSearch={s.setSearch}
          setPage={s.setPage}
          kategoriId={s.kategoriId}
          setKategoriId={s.setKategoriId}
          tipeSoftwareId={s.tipeSoftwareId}
          setTipeSoftwareId={s.setTipeSoftwareId}
          penyediaBarangId={s.penyediaBarangId}
          setPenyediaBarangId={s.setPenyediaBarangId}
          availableKategoris={s.availableKategoris}
          availableTipes={s.availableTipes}
          penyediaBarangs={s.lookups.penyedia_barangs}
          downloadingDocx={s.downloadingDocx}
          onOpenExport={() => s.handleOpenExportModal("all")}
          onOpenCreate={s.handleOpenCreateModal}
          onResetFilter={s.handleResetFilter}
        />

        <SoftwareStandarTable
          items={s.items}
          groups={groups}
          loading={s.loading}
          meta={s.meta}
          setPage={s.setPage}
          downloadingItemId={s.downloadingItemId}
          onResetFilter={s.handleResetFilter}
          onOpenAddToGroup={s.handleOpenAddToGroupModal}
          onOpenExportSingle={(id) => s.handleOpenExportModal("single", id)}
          onOpenEdit={s.handleOpenEditModal}
          onOpenDelete={s.handleOpenDeleteModal}
        />

        <SoftwareStandarFormModal
          isOpen={s.isModalOpen}
          onClose={() => s.setIsModalOpen(false)}
          isEditMode={s.isEditMode}
          submitting={s.submitting}
          isNewKelompok={s.isNewKelompok}
          setIsNewKelompok={s.setIsNewKelompok}
          formNomorKelompok={s.formNomorKelompok}
          setFormNomorKelompok={s.setFormNomorKelompok}
          getNextNomorKelompok={s.getNextNomorKelompok}
          lookups={s.lookups}
          availableKategoris={s.availableKategoris}
          availableTipes={s.availableTipes}
          formNama={s.formNama}
          setFormNama={s.setFormNama}
          formVersi={s.formVersi}
          setFormVersi={s.setFormVersi}
          formKategoriId={s.formKategoriId}
          setFormKategoriId={s.setFormKategoriId}
          formTipeId={s.formTipeId}
          setFormTipeId={s.setFormTipeId}
          isCustomTipe={s.isCustomTipe}
          setIsCustomTipe={s.setIsCustomTipe}
          formTipeBaru={s.formTipeBaru}
          setFormTipeBaru={s.setFormTipeBaru}
          formPenyediaId={s.formPenyediaId}
          setFormPenyediaId={s.setFormPenyediaId}
          isCustomVendor={s.isCustomVendor}
          setIsCustomVendor={s.setIsCustomVendor}
          formPenyediaBaru={s.formPenyediaBaru}
          setFormPenyediaBaru={s.setFormPenyediaBaru}
          formKeterangan={s.formKeterangan}
          setFormKeterangan={s.setFormKeterangan}
          onSubmit={s.handleSubmitForm}
        />

        <SoftwareStandarExportModal
          isOpen={s.isExportModalOpen}
          onClose={() => s.setIsExportModalOpen(false)}
          exportNoDokumen={s.exportNoDokumen}
          setExportNoDokumen={s.setExportNoDokumen}
          exportNoRevisi={s.exportNoRevisi}
          setExportNoRevisi={s.setExportNoRevisi}
          exportTanggalBerlaku={s.exportTanggalBerlaku}
          setExportTanggalBerlaku={s.setExportTanggalBerlaku}
          downloadingDocx={s.downloadingDocx}
          onExport={s.handleDoExport}
        />

        <SoftwareStandarDeleteModal
          isOpen={s.isDeleteModalOpen && Boolean(s.itemToDelete)}
          onClose={() => s.setIsDeleteModalOpen(false)}
          itemLabel={
            s.itemToDelete ? `${s.itemToDelete.nama_software} (${s.itemToDelete.versi})` : ""
          }
          deleting={s.deleting}
          onConfirmDelete={s.handleConfirmDelete}
        />
      </div>
    </ServiceRouteGuard>
  );
}
