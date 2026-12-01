"use client";

import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import VirtualisasiDashboard from "@/components/smki/virtualisasi/VirtualisasiDashboard";
import VirtualisasiFormView from "@/components/smki/virtualisasi/VirtualisasiFormView";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import {
  VirtualisasiDocumentView,
  VirtualisasiExportModal,
} from "@/components/smki/virtualisasi/VirtualisasiDocumentView";
import { useVirtualisasiPageState } from "@/components/smki/virtualisasi/useVirtualisasiPageState";

export default function FormulirDaftarAsetVirtualisasiPage() {
  const {
    mode,
    setMode,
    forms,
    filteredForms,
    draft,
    activeFormId,
    activeDocument,
    documentStatusFilter,
    setDocumentStatusFilter,
    searchQuery,
    setSearchQuery,
    errorMessage,
    setErrorMessage,
    storageReady,
    saving,
    openingFormId,
    exporting,
    exportConfirmationOpen,
    setExportConfirmationOpen,
    startNewForm,
    updateDraft,
    updateRow,
    addRow,
    removeRow,
    saveForm,
    deleteForm,
    openForm,
    exportDocx,
  } = useVirtualisasiPageState();
  useAutoOpenCreateModal(() => startNewForm());

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <style jsx global>{`
        @page { size: A4 landscape; margin: 12mm; }
        @media print {
          body * { visibility: hidden !important; }
          .virtualization-print, .virtualization-print * { visibility: visible !important; }
          .virtualization-print {
            position: absolute !important; inset: 0 auto auto 0 !important; width: 100% !important;
            margin: 0 !important; padding: 0 !important; border: 0 !important; box-shadow: none !important;
            color: #000 !important; background: #fff !important; font-family: Arial, Helvetica, sans-serif !important;
            font-size: 9pt !important;
          }
          .virtualization-print .document-header { width: 73% !important; margin: 0 0 28px 0 !important; table-layout: fixed !important; }
          .virtualization-print .asset-table { width: 83% !important; margin-left: 14% !important; table-layout: fixed !important; font-size: 8pt !important; }
          .virtualization-print table { border-collapse: collapse !important; }
          .virtualization-print th, .virtualization-print td { border: 1px solid #222 !important; color: #000 !important; padding: 4px 3px !important; overflow-wrap: anywhere !important; }
          .virtualization-print .document-body { padding: 0 !important; }
          .virtualization-print .asset-information { margin-bottom: 38px !important; }
          .virtualization-print .asset-table thead { display: table-header-group; }
          .virtualization-print .asset-table tr { break-inside: avoid; }
          .virtualization-print .document-notes { margin-top: 16px !important; }
        }
      `}</style>
      {mode === "dashboard" ? (
        <VirtualisasiDashboard
          forms={forms}
          filteredForms={filteredForms}
          storageReady={storageReady}
          saving={saving}
          openingFormId={openingFormId}
          exporting={exporting}
          searchQuery={searchQuery}
          documentStatusFilter={documentStatusFilter}
          errorMessage={errorMessage}
          onSearchChange={setSearchQuery}
          onStatusFilterChange={setDocumentStatusFilter}
          onOpenExport={() => setExportConfirmationOpen(true)}
          onStartNew={startNewForm}
          onOpenDocument={(form) => void openForm(form, "document")}
          onEditForm={(form) => void openForm(form, "form")}
          onDeleteForm={(id) => void deleteForm(id)}
        />
      ) : mode === "form" ? (
        <VirtualisasiFormView
          draft={draft}
          activeFormId={activeFormId}
          errorMessage={errorMessage}
          storageReady={storageReady}
          saving={saving}
          onBack={() => { setMode("dashboard"); setErrorMessage(""); }}
          onUpdateDraft={updateDraft}
          onUpdateRow={updateRow}
          onAddRow={addRow}
          onRemoveRow={removeRow}
          onSave={(status) => void saveForm(status)}
        />
      ) : activeDocument ? (
        <VirtualisasiDocumentView
          activeDocument={activeDocument}
          onBack={() => setMode("dashboard")}
          onEdit={(form) => void openForm(form, "form")}
          onPrint={() => window.print()}
        />
      ) : null}
      <VirtualisasiExportModal
        open={exportConfirmationOpen}
        exporting={exporting}
        count={filteredForms.length}
        onClose={() => setExportConfirmationOpen(false)}
        onConfirm={() => void exportDocx()}
      />
    </ServiceRouteGuard>
  );
}
