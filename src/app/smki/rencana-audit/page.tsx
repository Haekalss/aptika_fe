"use client";

import { Building2, CalendarCheck, CheckCircle2, Clock, FileDown, FileText } from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import RencanaAuditTableSection from "@/components/smki/rencana-audit/RencanaAuditTableSection";
import RencanaAuditCreateModal from "@/components/smki/rencana-audit/RencanaAuditCreateModal";
import RencanaAuditEditModal from "@/components/smki/rencana-audit/RencanaAuditEditModal";
import RencanaAuditDeleteModal from "@/components/smki/rencana-audit/RencanaAuditDeleteModal";
import RencanaAuditExportModal from "@/components/smki/rencana-audit/RencanaAuditExportModal";
import { useRencanaAuditPage } from "@/components/smki/rencana-audit/useRencanaAuditPage";

export default function FormulirRencanaAuditPage() {
  const { bidang } = useAuthStore();
  const state = useRencanaAuditPage();

  const metaCards = [
    { label: "NO. DOKUMEN", value: state.lookups.default_meta.no_dokumen, icon: FileText, bg: "bg-[#ecfdf5] text-[#059669]" },
    { label: "NO. REVISI", value: state.lookups.default_meta.no_revisi, icon: Clock, bg: "bg-[#f0fdfa] text-[#0d9488]" },
    { label: "TANGGAL BERLAKU", value: state.lookups.default_meta.tanggal_berlaku, icon: CheckCircle2, bg: "bg-[#ecfdf5] text-[#059669]" },
  ];

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-5 pb-16 max-w-7xl mx-auto px-2 sm:px-4 font-sans text-slate-800">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-7 text-white shadow-lg">
          <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
          <div className="absolute right-36 -top-12 w-48 h-48 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                <CalendarCheck size={22} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1.5">
                  Formulir Rencana Audit (F05-SMKI)
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                  Perencanaan dan penjadwalan kegiatan audit internal SMKI di lingkungan Aptika, penentuan kontrol ISO 27001, auditee, auditor, serta ekspor dokumen resmi.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 flex-shrink-0">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
                <Building2 size={16} className="text-emerald-200" />
                <span>Unit Kerja: <strong className="text-white">{bidang?.name || "Semua Bidang"}</strong></span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
                <FileDown size={16} className="text-emerald-200" />
                <span>Format Ekspor: <strong className="text-white">PDF / DOCX (F05-SMKI)</strong></span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {metaCards.map((card) => (
            <div key={card.label} className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center flex-shrink-0`}>
                <card.icon size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{card.label}</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">{card.value}</p>
              </div>
            </div>
          ))}
        </div>

        <RencanaAuditTableSection
          items={state.items}
          stats={state.stats}
          lookups={state.lookups}
          loading={state.loading}
          search={state.search}
          onSearchChange={state.setSearch}
          statusFilter={state.statusFilter}
          onStatusFilterChange={state.setStatusFilter}
          filterAuditorId={state.filterAuditorId}
          onFilterAuditorIdChange={state.setFilterAuditorId}
          isFilterDropdownOpen={state.isFilterDropdownOpen}
          setIsFilterDropdownOpen={state.setIsFilterDropdownOpen}
          page={state.page}
          setPage={state.setPage}
          meta={state.meta}
          onOpenExport={() => state.setIsExportModalOpen(true)}
          onOpenCreate={state.handleOpenCreateModal}
          onOpenEdit={state.handleOpenEditModal}
          onOpenDelete={(item) => {
            state.setItemToDelete(item);
            state.setIsDeleteModalOpen(true);
          }}
        />

        {state.isCreateModalOpen && (
          <RencanaAuditCreateModal
            lookups={state.lookups}
            kontrol={state.createKontrol}
            setKontrol={state.setCreateKontrol}
            bidangId={state.createBidangId}
            setBidangId={state.setCreateBidangId}
            lokasiText={state.createLokasiText}
            setLokasiText={state.setCreateLokasiText}
            tanggal={state.createTanggal}
            setTanggal={state.setCreateTanggal}
            auditorId={state.createAuditorId}
            setAuditorId={state.setCreateAuditorId}
            catatan={state.createCatatan}
            setCatatan={state.setCreateCatatan}
            submitting={state.createSubmitting}
            onClose={() => state.setIsCreateModalOpen(false)}
            onSubmit={state.handleSaveCreate}
          />
        )}

        {state.isEditModalOpen && state.editingItem && (
          <RencanaAuditEditModal
            editingItem={state.editingItem}
            lookups={state.lookups}
            isManualClause={state.isEditManualClause}
            setIsManualClause={state.setIsEditManualClause}
            kontrol={state.editKontrol}
            setKontrol={state.setEditKontrol}
            bidangId={state.editBidangId}
            setBidangId={state.setEditBidangId}
            lokasiText={state.editLokasiText}
            setLokasiText={state.setEditLokasiText}
            tanggal={state.editTanggal}
            setTanggal={state.setEditTanggal}
            auditorId={state.editAuditorId}
            setAuditorId={state.setEditAuditorId}
            status={state.editStatus}
            setStatus={state.setEditStatus}
            submitting={state.editSubmitting}
            onClose={() => state.setIsEditModalOpen(false)}
            onSubmit={state.handleSaveEdit}
          />
        )}

        {state.isDeleteModalOpen && state.itemToDelete && (
          <RencanaAuditDeleteModal
            submitting={state.deleteSubmitting}
            onCancel={() => state.setIsDeleteModalOpen(false)}
            onConfirm={state.handleConfirmDelete}
          />
        )}

        {state.isExportModalOpen && (
          <RencanaAuditExportModal
            items={state.items}
            lookups={state.lookups}
            pdfLeadAuditor={state.pdfLeadAuditor}
            pdfLeadAuditorNip={state.pdfLeadAuditorNip}
            isExportingPdf={state.isExportingPdf}
            onClose={() => state.setIsExportModalOpen(false)}
            onExportPdf={state.handleExportPdf}
          />
        )}
      </div>
    </ServiceRouteGuard>
  );
}
