"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useFr042 } from "@/components/smki/fr042/useFr042";
import { Fr042Toolbar } from "@/components/smki/fr042/Fr042Toolbar";
import Fr042Table from "@/components/smki/fr042/Fr042Table";
import Fr042FormModal from "@/components/smki/fr042/Fr042FormModal";
import Fr042DetailModal from "@/components/smki/fr042/Fr042DetailModal";
import Fr042PrintModal from "@/components/smki/fr042/Fr042PrintModal";
import Fr042DeleteModal from "@/components/smki/fr042/Fr042DeleteModal";
import Fr042PrintSheet from "@/components/smki/fr042/Fr042PrintSheet";

export default function Fr042RekomendasiPage() {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const h = useFr042();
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
          <div className={`fixed top-5 right-5 z-[60] flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-xs font-semibold border ${h.toastMessage.type === "success" ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"}`}>
            {h.toastMessage.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            <span>{h.toastMessage.text}</span>
            <button type="button" onClick={() => h.setToastMessage(null)}><X size={14} /></button>
          </div>
        )}
        <Fr042Toolbar search={h.search} filterStatus={h.filterStatus} onSearchChange={h.setSearch} onSearchSubmit={() => { h.setCurrentPage(1); h.loadData(1); }} onFilterStatusChange={(v) => { h.setFilterStatus(v); h.setCurrentPage(1); }} onResetFilter={h.resetFilter} onOpenCreate={h.openCreate} />
        <Fr042Table items={h.items} isLoading={h.isLoading} currentPage={h.currentPage} totalPages={h.totalPages} totalItems={h.totalItems} onRefresh={() => h.loadData(h.currentPage)} onResetFilter={h.resetFilter} onPageChange={h.setCurrentPage} onOpenDetail={h.openDetail} onOpenPrint={h.openPrintModal} onOpenEdit={h.openEdit} onOpenDelete={(item) => { h.setSelectedForm(item); h.setIsDeleteOpen(true); }} />
        <Fr042FormModal isOpen={h.isFormOpen} isEditMode={h.isEditMode} isSubmitting={h.isSubmitting} lookupData={h.lookupData} formData={h.formData} setFormData={h.setFormData} onClose={() => h.setIsFormOpen(false)} onSubmit={h.submitForm} />
        <Fr042DetailModal isOpen={h.isDetailOpen} selectedForm={h.selectedForm} onClose={() => h.setIsDetailOpen(false)} onOpenEdit={h.openEdit} onOpenPrintModal={h.openPrintModal} onOpenDelete={() => h.setIsDeleteOpen(true)} />
        <Fr042PrintModal isOpen={h.isPrintModalOpen} selectedForm={h.selectedForm} isExporting={h.isExporting} isExportDropdownOpen={isExportDropdownOpen} onClose={() => { setIsExportDropdownOpen(false); h.setIsPrintModalOpen(false); }} onToggleExportDropdown={() => setIsExportDropdownOpen((p) => !p)} onDownloadDocx={(id, no) => { setIsExportDropdownOpen(false); h.downloadDocx(id, no); }} onTriggerPrint={() => { setIsExportDropdownOpen(false); h.triggerPrint(); }} exportDropdownRef={exportDropdownRef} />
        <Fr042DeleteModal isOpen={h.isDeleteOpen} selectedForm={h.selectedForm} isSubmitting={h.isSubmitting} onClose={() => h.setIsDeleteOpen(false)} onConfirm={h.deleteConfirm} />
      </div>
      {h.selectedForm && <div id="print-document-root" className="hidden print:block"><Fr042PrintSheet doc={h.selectedForm} /></div>}
    </ServiceRouteGuard>
  );
}
