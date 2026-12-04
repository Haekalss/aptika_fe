"use client";

import React from "react";
import { BeritaAcaraExportModal } from "@/components/smki/berita-acara/BeritaAcaraExportModal";
import { BeritaAcaraTable } from "@/components/smki/berita-acara/BeritaAcaraTable";
import { BeritaAcaraDeleteModal } from "@/components/smki/berita-acara/BeritaAcaraDeleteModal";
import { BeritaAcaraHeader } from "@/components/smki/berita-acara/BeritaAcaraHeader";
import { BeritaAcaraToolbar } from "@/components/smki/berita-acara/BeritaAcaraToolbar";
import { BeritaAcaraPagination } from "@/components/smki/berita-acara/BeritaAcaraPagination";
import {
  BeritaAcaraFormModal,
  BeritaAcaraMediaModal,
  BeritaAcaraPreviewModal,
} from "@/components/smki/berita-acara/BeritaAcaraModals";
import {
  useBeritaAcara,
  formatShortDate,
} from "@/components/smki/berita-acara/useBeritaAcara";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import { useAuthStore } from "@/store/useAuthStore";

export default function BeritaAcaraPenghancuranPage() {
  const { bidang } = useAuthStore();
  const ba = useBeritaAcara();
  useAutoOpenCreateModal(() => ba.handleOpenCreateModal());

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-16">
        <BeritaAcaraHeader
          bidangName={bidang?.name}
          stats={ba.stats}
          onResetSearch={() => ba.setSearch("")}
        />

        <BeritaAcaraToolbar
          search={ba.search}
          onSearchChange={(val) => {
            ba.setSearch(val);
            ba.setPage(1);
          }}
          onOpenExport={() => ba.handleOpenExportModal()}
          onOpenCreate={ba.handleOpenCreateModal}
        />

        <BeritaAcaraTable
          items={ba.items}
          loading={ba.loading}
          page={ba.page}
          perPage={ba.meta.per_page}
          formatShortDate={formatShortDate}
          onOpenCreate={ba.handleOpenCreateModal}
          onOpenExport={ba.handleOpenExportModal}
          onOpenDetail={ba.handleOpenDetailPreview}
          onOpenEdit={ba.handleOpenEditModal}
          onOpenDelete={ba.handleOpenDeleteModal}
        />

        <BeritaAcaraPagination
          loading={ba.loading}
          itemCount={ba.items.length}
          page={ba.page}
          perPage={ba.meta.per_page}
          total={ba.meta.total}
          lastPage={ba.meta.last_page}
          onPageChange={ba.setPage}
        />

        <BeritaAcaraFormModal
          isOpen={ba.isFormModalOpen}
          onClose={() => ba.setIsFormModalOpen(false)}
          isEditMode={ba.isEditMode}
          submitting={ba.submitting}
          lookups={ba.lookups}
          formTanggalPelaksanaan={ba.formTanggalPelaksanaan}
          setFormTanggalPelaksanaan={ba.setFormTanggalPelaksanaan}
          formPelaksanaId={ba.formPelaksanaId}
          setFormPelaksanaId={ba.setFormPelaksanaId}
          setFormPelaksanaCustom={ba.setFormPelaksanaCustom}
          formNipPelaksana={ba.formNipPelaksana}
          setFormNipPelaksana={ba.setFormNipPelaksana}
          formAlasan={ba.formAlasan}
          setFormAlasan={ba.setFormAlasan}
          formDiketahuiCustom={ba.formDiketahuiCustom}
          setFormDiketahuiCustom={ba.setFormDiketahuiCustom}
          formNipDiketahui={ba.formNipDiketahui}
          setFormNipDiketahui={ba.setFormNipDiketahui}
          formDiketahuiId={ba.formDiketahuiId}
          setFormDiketahuiId={ba.setFormDiketahuiId}
          mediaItems={ba.mediaItems}
          onOpenAddMedia={ba.handleOpenAddMediaModal}
          onOpenEditMedia={ba.handleOpenEditMediaModal}
          onDeleteMedia={ba.handleDeleteMediaRow}
          onSubmit={ba.handleSaveMainForm}
        />

        <BeritaAcaraMediaModal
          isOpen={ba.isMediaModalOpen}
          onClose={() => ba.setIsMediaModalOpen(false)}
          mediaModalMode={ba.mediaModalMode}
          editingMediaIndex={ba.editingMediaIndex}
          mediaNama={ba.mediaNama}
          setMediaNama={ba.setMediaNama}
          mediaSpesifikasi={ba.mediaSpesifikasi}
          setMediaSpesifikasi={ba.setMediaSpesifikasi}
          mediaJenis={ba.mediaJenis}
          setMediaJenis={ba.setMediaJenis}
          mediaJumlah={ba.mediaJumlah}
          setMediaJumlah={ba.setMediaJumlah}
          mediaKeterangan={ba.mediaKeterangan}
          setMediaKeterangan={ba.setMediaKeterangan}
          mediaItems={ba.mediaItems}
          onOpenEditMedia={ba.handleOpenEditMediaModal}
          onDeleteMedia={ba.handleDeleteMediaRow}
          onSubmit={ba.handleSaveChildMedia}
        />

        <BeritaAcaraPreviewModal
          isOpen={ba.isPreviewModalOpen}
          onClose={() => ba.setIsPreviewModalOpen(false)}
          previewData={ba.previewData}
          onExport={ba.handleOpenExportModal}
        />

        <BeritaAcaraExportModal
          isOpen={ba.isExportModalOpen}
          onClose={() => ba.setIsExportModalOpen(false)}
          exportDocNo={ba.exportDocNo}
          setExportDocNo={ba.setExportDocNo}
          exportRevisi={ba.exportRevisi}
          setExportRevisi={ba.setExportRevisi}
          exportTanggalBerlaku={ba.exportTanggalBerlaku}
          setExportTanggalBerlaku={ba.setExportTanggalBerlaku}
          downloadingDocx={ba.downloadingDocx}
          onExport={ba.handleExecuteExportDocx}
        />

        <BeritaAcaraDeleteModal
          isOpen={ba.isDeleteModalOpen && Boolean(ba.itemToDelete)}
          onClose={() => ba.setIsDeleteModalOpen(false)}
          itemLabel={
            ba.itemToDelete?.nomor_dokumen || `BA-${ba.itemToDelete?.id_ba ?? ""}`
          }
          deleting={ba.deleting}
          onConfirmDelete={ba.handleExecuteDelete}
        />
      </div>
    </ServiceRouteGuard>
  );
}
