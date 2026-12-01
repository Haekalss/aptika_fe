"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useKerentananWeb } from "@/components/smki/kerentanan-web/useKerentananWeb";
import { KerentananWebToolbar } from "@/components/smki/kerentanan-web/KerentananWebToolbar";
import KerentananWebTable from "@/components/smki/kerentanan-web/KerentananWebTable";
import KerentananWebFormModal from "@/components/smki/kerentanan-web/KerentananWebFormModal";
import KerentananWebDetailModal from "@/components/smki/kerentanan-web/KerentananWebDetailModal";
import KerentananWebPrintModal from "@/components/smki/kerentanan-web/KerentananWebPrintModal";
import KerentananWebDeleteModal from "@/components/smki/kerentanan-web/KerentananWebDeleteModal";
import KerentananWebPrintSheet from "@/components/smki/kerentanan-web/KerentananWebPrintSheet";

export default function KerentananWebPage() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const h = useKerentananWeb();
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const exportDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target as Node)) {
        setIsExportDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!mounted) {
    return <ServiceRouteGuard requiredService="SMKI">{null}</ServiceRouteGuard>;
  }

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <style jsx global>{`
        @media print {
          @page { size: A4 portrait; margin: 10mm 12mm; }
          .no-print, .print\\:hidden, header, aside, nav { display: none !important; }
          #print-document-root { display: block !important; width: 100% !important; background: #fff !important; color: #000 !important; }
        }
      `}</style>

      <div className="flex flex-col gap-6 pb-12 no-print print:hidden">
        {h.toastMessage && (
          <div
            className={`fixed top-5 right-5 z-[60] flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-xs font-semibold border ${
              h.toastMessage.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800"
                : "bg-red-50 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-800"
            }`}
          >
            {h.toastMessage.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            <span>{h.toastMessage.text}</span>
            <button type="button" onClick={() => h.setToastMessage(null)} className="ml-2 hover:opacity-75">
              <X size={14} />
            </button>
          </div>
        )}

        <KerentananWebToolbar
          search={h.search}
          filterStatus={h.filterStatus}
          onSearchChange={h.setSearch}
          onSearchSubmit={() => { h.setCurrentPage(1); h.loadData(1); }}
          onFilterStatusChange={(val) => { h.setFilterStatus(val); h.setCurrentPage(1); }}
          onResetFilter={h.resetFilter}
          onOpenCreate={h.openCreate}
        />

        <KerentananWebTable
          items={h.items}
          isLoading={h.isLoading}
          currentPage={h.currentPage}
          totalPages={h.totalPages}
          totalItems={h.totalItems}
          onRefresh={() => h.loadData(h.currentPage)}
          onResetFilter={h.resetFilter}
          onPageChange={h.setCurrentPage}
          onOpenDetail={h.openDetail}
          onOpenPrint={h.openPrintModal}
          onOpenEdit={h.openEdit}
          onOpenDelete={(item) => { h.setSelectedForm(item); h.setIsDeleteOpen(true); }}
        />

        <KerentananWebFormModal
          isOpen={h.isFormOpen}
          isEditMode={h.isEditMode}
          isSubmitting={h.isSubmitting}
          lookupData={h.lookupData}
          formData={h.formData}
          setFormData={h.setFormData}
          onClose={() => h.setIsFormOpen(false)}
          onSubmit={h.submitForm}
        />

        <KerentananWebDetailModal
          isOpen={h.isDetailOpen}
          selectedForm={h.selectedForm}
          onClose={() => h.setIsDetailOpen(false)}
          onOpenEdit={h.openEdit}
          onOpenPrintModal={h.openPrintModal}
          onOpenDelete={() => h.setIsDeleteOpen(true)}
        />

        <KerentananWebPrintModal
          isOpen={h.isPrintModalOpen}
          selectedForm={h.selectedForm}
          isExporting={h.isExporting}
          isExportDropdownOpen={isExportDropdownOpen}
          onClose={() => {
            setIsExportDropdownOpen(false);
            h.setIsPrintModalOpen(false);
          }}
          onToggleExportDropdown={() => setIsExportDropdownOpen((prev) => !prev)}
          onDownloadDocx={(id, noDok) => {
            setIsExportDropdownOpen(false);
            h.downloadDocx(id, noDok);
          }}
          onTriggerPrint={() => {
            setIsExportDropdownOpen(false);
            h.triggerPrint();
          }}
          exportDropdownRef={exportDropdownRef}
        />

        <KerentananWebDeleteModal
          isOpen={h.isDeleteOpen}
          selectedForm={h.selectedForm}
          isSubmitting={h.isSubmitting}
          onClose={() => h.setIsDeleteOpen(false)}
          onConfirm={h.deleteConfirm}
        />
      </div>

      {h.selectedForm && (
        <div id="print-document-root" className="hidden print:block">
          <KerentananWebPrintSheet doc={h.selectedForm} />
        </div>
      )}
    </ServiceRouteGuard>
  );
}
