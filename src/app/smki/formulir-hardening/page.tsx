"use client";

import { useState, useEffect, useRef } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Search,
  Plus,
  X,
  RotateCcw,
  FileText,
  Building2,
} from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { HardeningToolbar } from "@/components/smki/hardening/HardeningToolbar";
import { useAuthStore } from "@/store/useAuthStore";
import HardeningDeleteModal from "@/components/smki/hardening/HardeningDeleteModal";
import HardeningDetailModal from "@/components/smki/hardening/HardeningDetailModal";
import HardeningPrintModal from "@/components/smki/hardening/HardeningPrintModal";
import HardeningFormModal from "@/components/smki/hardening/HardeningFormModal";
import HardeningTable from "@/components/smki/hardening/HardeningTable";
import { renderPrintDocument } from "@/components/smki/hardening/hardeningHelpers";
import { useFormulirHardening } from "@/components/smki/formulir-hardening/useFormulirHardening";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";

export default function FormulirHardeningPage() {
  const { bidang } = useAuthStore();
  const {
    items,
    isLoading,
    search,
    setSearch,
    filterJenis,
    setFilterJenis,
    filterStatus,
    setFilterStatus,
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    lookupAssets,
    suggestedNoDokumen,
    isFormOpen,
    setIsFormOpen,
    isDetailOpen,
    setIsDetailOpen,
    isDeleteOpen,
    setIsDeleteOpen,
    isPrintModalOpen,
    setIsPrintModalOpen,
    selectedForm,
    setSelectedForm,
    isEditMode,
    isSubmitting,
    isExporting,
    toastMessage,
    setToastMessage,
    formData,
    setFormData,
    loadData,
    resetFilter,
    openCreate,
    openEdit,
    openDetail,
    openPrintModal,
    submitForm,
    deleteConfirm,
    downloadDocx,
    triggerPrint,
  } = useFormulirHardening();
  useAutoOpenCreateModal(() => openCreate());

  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const exportDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        exportDropdownRef.current &&
        !exportDropdownRef.current.contains(event.target as Node)
      ) {
        setIsExportDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 15mm;
          }
          html,
          body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
            min-height: auto !important;
            overflow: visible !important;
          }
          .no-print,
          .print\\:hidden,
          header,
          aside,
          nav {
            display: none !important;
          }
          #print-document-root {
            display: block !important;
            position: static !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>

      <div className="flex flex-col gap-6 pb-12 no-print print:hidden">
        {toastMessage && (
          <div
            className={`fixed top-5 right-5 z-[60] flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-xs font-semibold border transition-all animate-in slide-in-from-top-3 ${
              toastMessage.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800"
                : "bg-red-50 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-800"
            }`}
          >
            {toastMessage.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertTriangle size={16} />
            )}
            <span>{toastMessage.text}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="ml-2 hover:opacity-75"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-6 sm:p-7 text-white shadow-lg">
          <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />
          <div className="absolute right-40 -top-10 w-44 h-44 rounded-full bg-teal-300/15 blur-xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                Formulir Hardening Pengecekan Aset
              </h1>
              <p className="text-sm text-emerald-100 leading-relaxed">
                Inventarisasi dan checklist kepatuhan hardening perangkat
                teknologi informasi (FR-047/KOM.03.05/SANDIKAMI) sesuai standar
                SMKI Diskominfo Jawa Barat.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 flex-shrink-0">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
                <Building2 size={16} className="text-emerald-300" />
                <span>
                  Unit Kerja:{" "}
                  <strong className="text-white">
                    {bidang?.name || "Bidang Aplikasi Informatika"}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold">
                <FileText size={16} className="text-teal-200" />
                <span>
                  Format Standar:{" "}
                  <strong className="text-teal-100">
                    FR-047 (PDF &amp; Word .docx)
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        <HardeningToolbar
          search={search}
          filterJenis={filterJenis}
          filterStatus={filterStatus}
          onSearchChange={(val) => { setSearch(val); setCurrentPage(1); }}
          onSearchSubmit={() => { setCurrentPage(1); loadData(1); }}
          onFilterJenisChange={(val) => { setFilterJenis(val); setCurrentPage(1); }}
          onFilterStatusChange={(val) => { setFilterStatus(val); setCurrentPage(1); }}
          onResetFilter={resetFilter}
          onOpenCreate={openCreate}
        />

        {/* Data Table Organism */}
        <HardeningTable
          items={items}
          isLoading={isLoading}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onRefresh={() => loadData(currentPage)}
          onResetFilter={resetFilter}
          onPageChange={setCurrentPage}
          onOpenDetail={openDetail}
          onOpenPrint={openPrintModal}
          onOpenEdit={openEdit}
          onOpenDelete={(item) => {
            setSelectedForm(item);
            setIsDeleteOpen(true);
          }}
        />

        {/* Modal Organisms */}
        <HardeningFormModal
          isOpen={isFormOpen}
          isEditMode={isEditMode}
          isSubmitting={isSubmitting}
          suggestedNoDokumen={suggestedNoDokumen}
          lookupAssets={lookupAssets}
          formData={formData}
          setFormData={setFormData}
          onClose={() => setIsFormOpen(false)}
          onSubmit={submitForm}
        />

        <HardeningDetailModal
          isOpen={isDetailOpen}
          selectedForm={selectedForm}
          onClose={() => setIsDetailOpen(false)}
          onOpenEdit={openEdit}
          onOpenPrintModal={openPrintModal}
          onOpenDelete={() => setIsDeleteOpen(true)}
        />

        <HardeningPrintModal
          isOpen={isPrintModalOpen}
          selectedForm={selectedForm}
          isExporting={isExporting}
          isExportDropdownOpen={isExportDropdownOpen}
          onClose={() => setIsPrintModalOpen(false)}
          onToggleExportDropdown={() =>
            setIsExportDropdownOpen(!isExportDropdownOpen)
          }
          onDownloadDocx={(id, noDok) => {
            setIsExportDropdownOpen(false);
            downloadDocx(id, noDok);
          }}
          onTriggerPrint={() => {
            setIsExportDropdownOpen(false);
            triggerPrint();
          }}
          exportDropdownRef={exportDropdownRef}
        />

        <HardeningDeleteModal
          isOpen={isDeleteOpen}
          selectedForm={selectedForm}
          isSubmitting={isSubmitting}
          onClose={() => setIsDeleteOpen(false)}
          onConfirm={deleteConfirm}
        />
      </div>

      {selectedForm && (
        <div
          id="print-document-root"
          className="hidden print:block bg-white text-black font-sans text-xs"
        >
          {renderPrintDocument(selectedForm)}
        </div>
      )}
    </ServiceRouteGuard>
  );
}
